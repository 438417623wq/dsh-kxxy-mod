import { randomUUID } from 'node:crypto'

export const DONE_MS = 8000
export const validId = (id) => typeof id === 'string' && id.trim().length > 0 && id.length <= 256 && !/[\p{Cc}\p{Cf}]/u.test(id)
const nat = (n) => Number.isSafeInteger(n) && n >= 0
const endings = new Map(Object.entries({ completed: '已完成', blocked: '已阻止', aborted: '已中止', error: '出错结束', 'max-tokens': '达到输出上限' }))

// rc.3 dsh-api-session-controller: hasApiSessionSubagentOwner + ordinary live Agent check.
export function mainAgent(ctx, s) {
  if (!s?.header || s.header.origin !== undefined || !validId(s.id) || ctx.sessions.get(s.id) !== s) return
  const a = ctx.agents.get(s.id)
  if (!a || a.session !== s || a.id !== s.id) return
  if (s.header.parentSession !== undefined) {
    const parent = ctx.agents.get(s.header.parentSession)
    if (parent && (typeof ctx.agents.isOwnedBy !== 'function' || ctx.agents.isOwnedBy(s.id, parent))) return
  }
  return a
}

// Re-read the official projection, not private driver fields or conversation history.
export function liveTurn(ctx, s) {
  const agent = mainAgent(ctx, s)
  if (agent?.status !== 'running') return
  const b = ctx.agents.turnBoundaryOf?.(s) // host-only: intentionally absent from wire snapshots
  if (!b || !nat(s.firstLiveSeq) || !nat(b.openTurnStartSeq) || b.openTurnStartSeq < s.firstLiveSeq ||
      !nat(s.seq) || b.openTurnStartSeq >= s.seq || !nat(b.lastTurn) || b.lastTurn < 1) return
  return { agent, start: b.openTurnStartSeq, turn: b.lastTurn }
}

export function mainSource(ctx, clock = Date.now) {
  const tasks = new Map(), titles = new WeakMap()
  // rc.3's fallback title can literally be the first prompt. Only surface a user rename.
  function titleOf(record) {
    return record?.source?.kind === 'user' && typeof record.title === 'string'
      ? Array.from(record.title.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim()).slice(0, 60).join('') : ''
  }
  function shortTitle(s) {
    if (!titles.has(s)) {
      try { titles.set(s, titleOf(ctx.get?.('sessionTitle')?.get(s))) } catch { titles.set(s, '') }
    }
    return titles.get(s)
  }
  let order = 0
  function task(s, agent, start, turn) {
    let t = tasks.get(s.id)
    if (t?.session !== s || t.agent !== agent || t.start !== start || t.turn !== turn) {
      t = { token: randomUUID(), session: s, agent, start, turn, order: ++order }
      tasks.set(s.id, t)
    }
    return t
  }
  const off = ctx.on('session/event', (s, e) => {
    if (e.type === 'session/title') { titles.set(s, titleOf(e.data)); return }
    if (!['turn/start', 'step/start', 'turn/end'].includes(e.type)) return
    try {
      const a = mainAgent(ctx, s)
      if (!a || !nat(e.seq) || !nat(s.firstLiveSeq) || e.seq < s.firstLiveSeq || !nat(e.data?.turn) || !e.data.turn) return
      if (e.type === 'turn/start') { if (a.status === 'running') task(s, a, e.seq, e.data.turn); return }
      const t = tasks.get(s.id)
      if (!t || t.session !== s || t.agent !== a || t.turn !== e.data.turn || e.seq <= t.start || t.endedAt !== undefined) return
      if (e.type === 'step/start' && nat(e.data.step) && e.data.step > 0) t.step = e.data.step
      if (e.type === 'turn/end') { t.endedAt = clock(); t.ending = endings.get(e.data.reason?.kind) || '已结束'; t.order = ++order }
    } catch { /* Observers must never break the Agent's event dispatch. */ }
  })
  return {
    current() {
      const now = clock(), candidates = []
      for (const s of ctx.sessions.list()) {
        const live = liveTurn(ctx, s)
        if (live) {
          const t = task(s, live.agent, live.start, live.turn)
          if (t.endedAt === undefined) candidates.push(t)
        }
      }
      const running = new Set(candidates)
      for (const [id, t] of tasks) {
        if (running.has(t)) continue
        if (t.endedAt !== undefined && now >= t.endedAt && now - t.endedAt < DONE_MS && mainAgent(ctx, t.session) === t.agent) candidates.push(t)
        else tasks.delete(id)
      }
      const t = candidates.sort((a, b) => Number(b.endedAt === undefined) - Number(a.endedAt === undefined) || b.order - a.order)[0]
      if (!t) return
      const done = t.endedAt !== undefined
      const actions = []
      if (!done && !t.stopRequested && typeof t.agent.cancel === 'function') actions.push({ id: 'stop-turn', label: '停止本轮' })
      actions.push({ id: 'open-session', label: '打开会话' })
      return {
        key: JSON.stringify([t.token, done, !!t.stopRequested]), sessionId: t.session.id,
        state: done ? 'done' : 'running', title: shortTitle(t.session) || (done ? '主对话本轮已结束' : '主对话运行中'), actions,
        detail: `第 ${t.turn} 轮` + (done ? ` · ${t.ending}` : t.stopRequested ? ' · 已请求停止' : t.step ? ` · 步骤 ${t.step}` : ''),
        run(id) {
          if (id !== 'stop-turn' || t.stopRequested || t.endedAt !== undefined || tasks.get(t.session.id) !== t) return
          // No await between the authoritative identity check and the exact official cancel call.
          const live = liveTurn(ctx, t.session)
          if (live?.agent !== t.agent || live.start !== t.start || live.turn !== t.turn) return
          t.stopRequested = true
          live.agent.cancel({ kind: 'user' }, { keepInbox: true })
        },
      }
    },
    dispose() { off(); tasks.clear() },
  }
}
