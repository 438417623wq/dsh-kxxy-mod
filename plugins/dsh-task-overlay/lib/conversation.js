import { randomUUID } from 'node:crypto'
import { liveTurn, mainAgent, validId } from './main.js'

const nat = n => Number.isSafeInteger(n) && n >= 0
const plain = s => s.replace(/[\p{Cc}\p{Cf}]/gu, c => c === '\n' || c === '\t' ? c : ' ')
const clip = (s, n) => s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '')
const LIMIT = 2000
export const validInput = s => typeof s === 'string' && s.length <= LIMIT && !!s.trim() && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(s)

// rc.3 dsh-session/src/surface.ts: append-origin (not replacement) is the human transcript.
// dsh-llm/src/types.ts: TextBlock is the only plain text visible to the end user.
function publicMessage(e) {
  if (e?.surfaceOp !== 'append') return
  const user = e.type === 'user/message', role = user ? 'user' : 'assistant'
  if (!user && e.type !== 'assistant/message') return
  const m = user ? e.data : e.data?.message
  if (m?.role !== role || m.source?.kind !== (user ? 'user' : 'model') || !validId(m.id) || !Array.isArray(m.content)) return
  let body = ''
  for (const part of m.content) {
    if (part?.type !== 'text' || typeof part.text !== 'string') continue
    body += clip(plain(part.text.slice(0, LIMIT)), LIMIT - body.length)
    if (body.length >= LIMIT) break
  }
  if (body.trim()) return { id: m.id, role, text: body }
}
function history(b) {
  const { s } = b
  if (!nat(s.seq)) throw new Error('invalid session log')
  if (b.seq === s.seq) return b.history
  const items = [], previous = b.seq !== undefined && b.seq < s.seq ? b.seq : 0
  // Fetch bounded pages from the tail instead of snapshotting an entire long Session.
  for (let end = s.seq; end > previous && items.length < 20;) {
    const start = Math.max(previous, end - 128), events = s.snapshotEvents(start, end)
    for (let i = events.length - 1; i >= 0 && items.length < 20; i--) {
      const m = publicMessage(events[i]); if (m) items.push(m)
    }
    end = start
    if (previous && end === previous) items.push(...b.history.slice().reverse())
  }
  b.seq = s.seq; b.history = items.slice(0, 20).reverse()
  return b.history
}
function messages(b, live) {
  const items = history(b).slice(), a = b.stream
  if (a && a.turn === live?.turn && a.start === live.start && a.text.trim()) items.push({ id: a.id, role: 'assistant', text: a.text })
  const result = [], seen = new Set(); let budget = 8000
  for (let i = items.length - 1; i >= 0 && result.length < 20 && budget > 0; i--) {
    const m = items[i]; if (seen.has(m.id)) continue
    seen.add(m.id)
    const text = clip(m.text, budget)
    if (text) { result.push({ ...m, text }); budget -= text.length }
  }
  return result.reverse()
}
// As in rc.3 SessionCommandController.hasPromptRequest: an inbox splice is already an
// admission (even if the user later removes it). An inherited parent's receipt is not ours.
function admitted(s, id) {
  if (!nat(s.inheritedEventCount)) throw new Error('unverified session history')
  const key = id.toLowerCase()
  const has = m => m?.source?.kind === 'user' && typeof m.source.rpcId === 'string' && m.source.rpcId.toLowerCase() === key
  for (let end = s.seq; end > s.inheritedEventCount;) {
    const start = Math.max(s.inheritedEventCount, end - 256)
    for (const e of s.snapshotEvents(start, end)) {
      if ((e.type === 'user/message' && has(e.data)) || (e.type === 'agent/inbox/spliced' && e.data?.inserted?.some(has))) return true
    }
    end = start
  }
  return false
}
export function conversationSource(ctx, getFactory) {
  let binding
  function eligible(s) {
    const archived = ctx.get('workspaceRegistry')?.archivedSessionIds
    if (!s || !Array.isArray(archived) || archived.includes(s.id)) return
    return mainAgent(ctx, s)
  }
  // Do not subscribe to, or retain raw chunks from, any other Agent.
  const off = ctx.on('agent/assistant-stream', ({ agent, frame }) => {
    const b = binding
    if (!b || b.agent !== agent) return
    try {
      if (frame.type === 'start') {
        const live = liveTurn(ctx, b.s)
        b.stream = live && live.turn === frame.turn && nat(frame.revision) && frame.revision > 0 && validId(frame.attemptId) && nat(frame.step) && frame.step > 0
          ? { attempt: frame.attemptId, id: `stream-${randomUUID()}`, turn: live.turn, start: live.start, revision: frame.revision, index: 0, text: '' } : undefined
        return
      }
      const a = b.stream
      if (!a) return
      if (frame.type !== 'chunk' || frame.attemptId !== a.attempt || frame.revision !== a.revision + 1 || frame.index !== a.index) { b.stream = undefined; return }
      a.revision = frame.revision; a.index++
      if (frame.chunk?.type === 'text-delta' && nat(frame.chunk.index) && typeof frame.chunk.text === 'string') {
        a.text = clip(a.text + plain(frame.chunk.text.slice(0, LIMIT)), LIMIT)
      }
    } catch { b.stream = undefined }
  }, { global: true })
  return {
    current(selection, attention) {
      const s = selection && ctx.sessions.get(selection.sessionId), agent = eligible(s)
      if (!agent || !['idle', 'running'].includes(agent.status) || typeof s.snapshotEvents !== 'function') { binding = undefined; return }
      const bindingId = selection.selectionId
      if (!binding || binding.s !== s || binding.agent !== agent || binding.id !== bindingId) binding = { s, agent, id: bindingId, generation: randomUUID() }
      const b = binding, live = liveTurn(ctx, s), running = agent.status === 'running'
      const state = attention ? 'waiting' : running ? 'running' : 'idle'
      const stop = live && `${live.start}:${live.turn}`, canStop = !!stop && b.stopped !== stop && typeof agent.cancel === 'function'
      const actions = attention ? attention.actions : [...(canStop ? [{ id: 'stop-turn', label: '停止本轮' }] : []), { id: 'open-session', label: '打开会话' }]
      const named = ctx.get('sessionTitle')?.get(s)
      const title = named?.source?.kind === 'user' && typeof named.title === 'string' && Array.from(named.title.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim()).slice(0, 60).join('') || '当前主对话'
      const isCurrent = () => binding === b && eligible(s) === agent
      return {
        key: JSON.stringify([b.generation, state, stop, canStop, attention?.key]), bindingId, generation: b.generation, sessionId: s.id,
        state, title: attention?.title ?? title, detail: attention?.detail ?? (live ? `第 ${live.turn} 轮` : running ? '运行中' : '可继续对话'), actions,
        chat: { title, status: state, messages: messages(b, live), ...(attention ? { attention: { title: attention.title, detail: attention.detail } } : {}) },
        run(id) {
          if (!isCurrent()) return
          if (attention) { attention.run(id); return }
          if (id !== 'stop-turn' || !canStop || b.stopped === stop) return
          const now = liveTurn(ctx, s)
          if (now?.agent !== agent || now.start !== live.start || now.turn !== live.turn) return
          b.stopped = stop; agent.cancel({ kind: 'user' }, { keepInbox: true })
        },
        send(id, text, stillBound) {
          if (!validInput(text)) return { status: 'failed', detail: '请输入 1 至 2000 字的非空文本' }
          const createUserMessage = getFactory()
          if (typeof createUserMessage !== 'function' || typeof agent.followup !== 'function' || !isCurrent()) return { status: 'failed', detail: '当前会话不能接收追问' }
          if (admitted(s, id)) return { status: 'accepted' }
          const message = createUserMessage({ content: [{ type: 'text', text }], source: { kind: 'user', rpcId: id } })
          if (!isCurrent() || !stillBound()) return { status: 'failed', detail: '绑定或授权已失效' }
          const queued = agent.status === 'running'
          // The very same synchronous final step as SessionCommandController.prompt(mode=queue).
          // No asynchronous resolver can awaken a cold or replacement Agent after a switch.
          try { agent.followup(message) }
          catch (error) { if (!admitted(s, id)) throw error } // a splice observer can throw after durable admission
          return { status: queued ? 'queued' : 'accepted' }
        },
      }
    },
    reset() { binding = undefined }, dispose() { binding = undefined; off() },
  }
}
