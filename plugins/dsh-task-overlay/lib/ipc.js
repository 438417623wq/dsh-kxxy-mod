import { randomUUID } from 'node:crypto'
import { closeSync, constants, fchownSync, fstatSync, lstatSync, openSync, readSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { validId } from './main.js'

export const OWNER = 'dsh-task-overlay'
export const HEARTBEAT_MS = 1500
const LEASE_MS = 4000, CLICK_MS = 5000
const json = (p, max = 32768, owner) => {
  let fd
  try {
    if (!lstatSync(p).isFile()) return
    fd = openSync(p, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
    const stat = fstatSync(fd)
    if (stat.isFile() && stat.size <= max && (!owner || (stat.uid === owner.uid && stat.gid === owner.gid))) {
      const b = Buffer.alloc(stat.size + 1)
      let n = 0
      while (n < b.length) { const size = readSync(fd, b, n, b.length - n); if (!size) break; n += size }
      if (n === stat.size) return JSON.parse(b.toString('utf8', 0, n).replace(/^\uFEFF/, ''))
    }
  } catch { /* A missing, partial or unsupported record confers no capability. */ }
  finally { if (fd !== undefined) closeSync(fd) }
}
const files = (dir) => {
  try { return readdirSync(dir, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name) } catch { return [] }
}
const remove = (p) => { try { unlinkSync(p); return true } catch { return false } }
const text = (s, limit) => typeof s === 'string' ? Array.from(s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim()).slice(0, limit).join('') : ''

function allowed(profile, ipc, owner) {
  const manifest = json(join(profile, 'package.json'), 256 * 1024)
  const bundles = manifest?.dsh?.profile?.bundles
  if (!Array.isArray(bundles) || !bundles.includes(OWNER) || typeof manifest.dependencies?.[OWNER] !== 'string') return false
  // A removed package must not be kept alive by its already-loaded JS module.
  if (json(join(profile, 'node_modules', OWNER, 'package.json'))?.name !== OWNER) return false
  const c = json(join(ipc, 'capabilities.json'), 32768, owner)
  if (c?.version === 1 && c.canDraw === true && Array.isArray(c.allowedOwners) && c.allowedOwners.includes(OWNER)) return c
}

function attention(root, answer, now, onlySession) {
  const dir = join(root, 'attention')
  let item
  for (const f of files(dir)) {
    if (!/^active-[A-Za-z0-9._-]{1,64}\.json$/.test(f)) continue
    const a = json(join(dir, f))
    if (!a || !validId(a.id) || f !== `active-${a.id.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 64)}.json` ||
        (a.sessionId != null && !validId(a.sessionId)) || !Number.isSafeInteger(a.createdAt) || a.createdAt <= 0 || a.createdAt > now) continue
    if ((onlySession !== undefined && a.sessionId !== onlySession)) continue
    if (!item || a.createdAt > item.createdAt || (a.createdAt === item.createdAt && a.id > item.id)) item = a
  }
  if (!item) return
  const sessionId = item.sessionId ?? undefined
  const choices = new Map(), actions = []
  if (typeof answer === 'function' && Array.isArray(item.actions)) {
    item.actions.slice(0, 3).forEach((a, i) => {
      if (!validId(a?.key) || !text(a.label, 20)) return
      const id = `answer-${i}`
      choices.set(id, a.key)
      actions.push({ id, label: text(a.label, 20) })
    })
  }
  if (sessionId) actions.push({ id: 'open-session', label: '打开会话' })
  const title = text(item.title, 60) || '等待确认', detail = text(item.body, 160) || '有一条尚未处理的请求'
  return {
    key: JSON.stringify(['attention', item.id, sessionId, item.createdAt, title, detail, actions, [...choices]]),
    sessionId, state: 'waiting', title, detail, actions,
    run(id) {
      if (choices.has(id)) answer(root, { id: item.id, sessionId: sessionId ?? null, action: choices.get(id), createdAt: item.createdAt }, 'overlay')
    },
  }
}

// Android gives each user a 100000-wide UID range, ordinary apps occupy appId 10000..19999.
// filesDir/engine/overlay-v1 and the capability file must agree with the native app's filesDir.
export function rootRecipient(filesDir, dir, caps) {
  const uid = caps.uid, gid = caps.gid, appId = uid % 100000
  if (!filesDir.isDirectory() || !dir.isDirectory() || !caps.isFile() || !Number.isSafeInteger(uid) ||
      appId < 10000 || appId > 19999 || gid !== uid || dir.uid !== uid || dir.gid !== gid || filesDir.uid !== uid) {
    throw new Error('unverified overlay recipient')
  }
  return { uid, gid }
}

export function writeCard(target, tmp, body, owner, assign = fchownSync) {
  const fd = openSync(tmp, 'wx', 0o600)
  try {
    try {
      writeFileSync(fd, JSON.stringify(body))
      if (owner) assign(fd, owner.uid, owner.gid) // only our new regular file; no path-based chmod/chown
    } finally { closeSync(fd) }
    renameSync(tmp, target)
  } finally { remove(tmp) }
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const fresh = (at, now, ttl) => Number.isSafeInteger(at) && at > 0 && at <= now && now - at < ttl

export function publisher({ root, profile, getMain, getAnswer, getChat, inactiveChat = () => {}, inactive = () => {}, clock = Date.now, euid = process.geteuid?.() }) {
  const dir = join(root, 'overlay-v1'), target = join(dir, 'card.json'), chatFile = join(dir, 'chat.json'), instance = randomUUID()
  let view, lease, stopped = false
  const own = card => card?.owner === OWNER && card.instance === instance
  const consumed = new Set() // no eviction/replay within this publisher instance; contains only UUIDs
  function recipient() {
    const d = lstatSync(dir)
    if (!d.isDirectory() || !lstatSync(root).isDirectory()) throw new Error('invalid overlay directory')
    return euid === 0 ? rootRecipient(lstatSync(dirname(root)), d, lstatSync(join(dir, 'capabilities.json'))) : null
  }
  function clearMail(owner) {
    for (const file of files(dir)) {
      if (!file.startsWith('chat-send-') || !file.endsWith('.json') || !uuid.test(file.slice(10, -5))) continue
      const path = join(dir, file)
      if (own(json(path, 32768, owner))) remove(path)
    }
  }
  function clearChat(owner) {
    if (lease) clearMail(owner)
    lease = undefined; inactiveChat()
    if (own(json(chatFile, 65536))) remove(chatFile)
  }
  function clear() {
    const hadLease = !!lease
    view = lease = undefined; inactiveChat()
    try {
      const owner = recipient()
      if (hadLease) clearMail(owner)
      if (own(json(target))) remove(target)
      if (own(json(chatFile, 65536))) remove(chatFile)
    } catch { /* Never unlink through an untrusted parent. The native lease expires. */ }
  }
  function selection(now, owner) {
    const s = json(join(dir, 'selection.json'), 4096, owner)
    if (s?.version === 2 && s.owner === OWNER && validId(s.sessionId) && typeof s.selectionId === 'string' && uuid.test(s.selectionId) && fresh(s.updatedAt, now, LEASE_MS)) return s
  }
  function select(now, owner, caps) {
    if (caps.chatVersion === 2) {
      const s = selection(now, owner)
      if (s) return getChat?.()?.current(s, attention(root, getAnswer(), now, s.sessionId))
      return
    }
    let main
    try { main = getMain()?.current() } catch { /* Service loss never fabricates a terminal state. */ }
    return attention(root, getAnswer(), now) || main
  }
  function tick() {
    if (stopped) return
    try {
      const owner = recipient(), caps = allowed(profile, dir, owner)
      if (!caps) { clear(); inactive(); return }
      const v2 = caps.chatVersion === 2
      // Re-read native authorization/selection immediately before each operation, not only on heartbeat.
      const authorized = candidate => {
        const currentOwner = recipient(), c = allowed(profile, dir, currentOwner)
        if (!c || (c.chatVersion === 2) !== v2 || currentOwner?.uid !== owner?.uid) return false
        if (!v2) return true
        const sel = selection(clock(), owner)
        return !!candidate && !!sel && sel.sessionId === candidate.sessionId && sel.selectionId === candidate.bindingId
      }
      let now = clock()
      const existing = json(target), previous = v2 ? json(chatFile, 65536) : null
      if (existing && !own(existing) && Number.isSafeInteger(existing.updatedAt) && now - existing.updatedAt < LEASE_MS) {
        view = lease = undefined; inactiveChat(); return
      }
      if (!v2) clearChat(owner)
      let candidate = select(now, owner, caps)
      const cardWasLive = own(existing) && view && existing.cardId === view.id && existing.updatedAt === view.last && fresh(view.last, now, LEASE_MS)
      if (!cardWasLive || !own(previous) || previous.cardId !== view?.id || previous.updatedAt !== view?.last ||
          previous.bindingId !== candidate?.bindingId || lease?.generation !== candidate?.generation) lease = undefined
      if (!cardWasLive || view?.key !== candidate?.key || (v2 && !lease)) view = undefined
      const names = files(dir)
      for (const f of names) {
        const send = v2 && f.startsWith('chat-send-') && f.endsWith('.json') && uuid.test(f.slice(10, -5))
        if (!send && !/^event-[A-Za-z0-9._-]+\.json$/.test(f)) continue
        const path = join(dir, f), e = json(path, 32768, owner)
        if (e?.owner !== OWNER) continue
        if (e.instance !== instance && fresh(e.at, now, CLICK_MS + 1)) continue
        if (!remove(path) || !candidate || e.instance !== instance || (e.sessionId ?? undefined) !== candidate.sessionId || !fresh(e.at, now, CLICK_MS + 1)) continue
        if (send) {
          if (!lease || e.version !== 2 || e.bindingId !== candidate.bindingId || e.requestId !== f.slice(10, -5) ||
              e.at < lease.since || consumed.has(e.requestId.toLowerCase())) continue
          const stillBound = () => authorized(candidate) && fresh(existing.updatedAt, clock(), LEASE_MS) && fresh(e.at, clock(), CLICK_MS + 1)
          if (!stillBound()) { clear(); return }
          // Mark before constructing/admitting a message, including throw-after-splice errors.
          consumed.add(e.requestId.toLowerCase())
          let result
          try { result = candidate.send(e.requestId, e.text, stillBound) } catch { result = { status: 'failed', detail: '无法确认追问已接收，请检查主对话' } }
          lease.receipt = { requestId: e.requestId, ...result }
        } else {
          if (!view || e.version !== 1 || e.cardId !== view.id || e.at < view.since || view.key !== candidate.key ||
              !candidate.actions.some(a => a.id === e.actionId) || e.actionId === 'open-session') continue
          if (!authorized(candidate) || !fresh(view.last, clock(), LEASE_MS)) { clear(); return }
          view = undefined // retire the whole click ticket before the side effect
          candidate.run(e.actionId)
        }
        now = clock(); candidate = select(now, owner, caps)
        if (lease?.generation !== candidate?.generation) lease = undefined
        if (view?.key !== candidate?.key) view = undefined
      }
      if (!candidate || !authorized(candidate)) { clear(); return }
      now = clock()
      const ticket = view ?? { key: candidate.key, id: randomUUID(), since: now }
      const body = { version: 1, owner: OWNER, instance, cardId: ticket.id, sessionId: candidate.sessionId,
        state: candidate.state, title: candidate.title, detail: candidate.detail, updatedAt: now, actions: candidate.actions }
      if (v2) {
        lease ??= { generation: candidate.generation, since: now }
        const chat = { version: 2, owner: OWNER, instance, sessionId: body.sessionId, bindingId: candidate.bindingId,
          updatedAt: now, ...candidate.chat, actions: body.actions, cardId: ticket.id, ...(lease.receipt && { receipt: lease.receipt }) }
        writeCard(chatFile, join(dir, `.chat-${instance}.tmp`), chat, owner)
      }
      // Commit the matching lease last. Mixed snapshots have different timestamps or card IDs.
      writeCard(target, join(dir, `.card-${instance}.tmp`), body, owner)
      view = { ...ticket, last: now }
    } catch { clear(); inactive() }
  }
  return { tick, dispose() { stopped = true; clear(); inactive(); consumed.clear() } }
}
