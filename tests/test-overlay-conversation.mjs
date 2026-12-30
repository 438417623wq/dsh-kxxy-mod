import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import vm from 'node:vm'
import { OWNER, publisher } from '../plugins/dsh-task-overlay/lib/ipc.js'
import { conversationSource } from '../plugins/dsh-task-overlay/lib/conversation.js'
import { loadMessage } from '../plugins/dsh-task-overlay/lib/index.js'

const put = (path, value) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(value)) }
const read = p => existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : undefined
function rig(t) {
  const root = mkdtempSync(join(tmpdir(), 'kxxy-local-chat-')), dir = join(root, 'overlay-v1'), profile = join(root, 'profile')
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const sessions = new Map(), agents = new Map(), stops = [], sends = [], answers = [], frames = new Set(), archived = []
  const ctx = { sessions: { get: id => sessions.get(id) }, agents: { get: id => agents.get(id), turnBoundaryOf: s => s.boundary, isOwnedBy: (id, a) => agents.get(id).owner === a },
    get: key => key === 'workspaceRegistry' ? { archivedSessionIds: archived } : key === 'sessionTitle' ? { get: s => s.title } : undefined,
    on(name, cb, opt) { assert.equal(name, 'agent/assistant-stream'); assert.equal(opt.global, true); frames.add(cb); return () => frames.delete(cb) } }
  const state = { now: 100000, factory: input => ({ id: randomUUID(), role: 'user', ...input }) }
  function add(id) {
    const events = [], s = { id, header: {}, events, firstLiveSeq: 0, inheritedEventCount: 0, get seq() { return events.length },
      snapshotEvents: (start, end) => events.slice(start, end), add(type, data, surfaceOp) { events.push({ type, data, seq: events.length, surfaceOp }) } }
    const agent = { id, session: s, status: 'idle', cancel(...args) { stops.push([id, ...args]) }, followup(m) {
      sends.push([id, m]); s.add('agent/inbox/spliced', { inserted: [m] })
    } }
    sessions.set(id, s); agents.set(id, agent); return s
  }
  function turn(s, n) { agents.get(s.id).status = 'running'; s.boundary = { openTurnStartSeq: s.seq, lastTurn: n }; s.add('turn/start', { turn: n }) }
  function wait(s, id, body = '确认删除当前草稿') { const path = join(root, 'attention', `active-${id}.json`); put(path, { id, sessionId: s.id, createdAt: state.now, title: '检查请求', body, actions: [{ key: 'deny', label: '拒绝' }] }); return path }
  const cap = (patch = {}) => put(join(dir, 'capabilities.json'), { version: 1, chatVersion: 2, canDraw: true, allowedOwners: [OWNER], ...patch })
  cap(); put(join(profile, 'package.json'), { dependencies: { [OWNER]: 'test' }, dsh: { profile: { bundles: [OWNER] } } }); put(join(profile, 'node_modules', OWNER, 'package.json'), { name: OWNER })
  const selection = (id, key = randomUUID(), extra) => { put(join(dir, 'selection.json'), { version: 2, owner: OWNER, sessionId: id, selectionId: key, updatedAt: state.now, ...extra }); return key }
  const open = (uid = 10123) => {
    let chat
    const p = publisher({ root, profile, euid: uid, clock: () => state.now, getMain: () => ({ current: () => ({ state: 'running', key: 'legacy', sessionId: 'other', title: 'v1', detail: '', actions: [] }) }),
      getAnswer: () => (root, req, source) => { answers.push([req, source]); rmSync(join(root, 'attention', `active-${req.id}.json`), { force: true }) },
      getChat: () => chat ??= conversationSource(ctx, () => state.factory), inactiveChat: () => { chat?.dispose(); chat = undefined } })
    t.after(p.dispose); return p
  }
  const p = open(), chat = () => read(join(dir, 'chat.json')), card = () => read(join(dir, 'card.json'))
  const mail = (c, text, requestId = randomUUID(), patch, fileId = requestId) => { put(join(dir, `chat-send-${fileId}.json`), { version: 2, owner: OWNER,
    instance: c.instance, sessionId: c.sessionId, bindingId: c.bindingId, requestId, text, at: state.now, ...patch }); return requestId }
  const click = (c, actionId) => put(join(dir, `event-${randomUUID()}.json`), { version: 1, owner: OWNER, instance: c.instance, sessionId: c.sessionId, cardId: c.cardId, actionId, at: state.now })
  const frame = (s, f) => { for (const cb of frames) cb({ agent: agents.get(s.id), frame: f }) }
  return { ...p, root, dir, state, open, ctx, agents, sessions, sends, stops, answers, archived, frames, chat, card, selection, cap, wait, click, mail, add, turn, frame }
}
const text = text => ({ type: 'text', text })
const user = (id, ...content) => ({ id, role: 'user', source: { kind: 'user' }, content })
const model = (id, ...content) => ({ message: { id, role: 'assistant', source: { kind: 'model', replayState: 'SECRET' }, content } })

test('rc.3 mainView selection is local, unique, catalogued and not archived; rotate on deselection, not blur', () => {
  function browser(hostname, frame = false) {
    const w = new EventTarget(), dispose = [], listeners = new Set(), watch = fn => { listeners.add(fn); return () => listeners.delete(fn) }
    const state = { phase: 'ready', ids: ['a','b'], byId: { a: { id: 'a', retainedBy: { mainView: 1 } }, b: { id: 'b', retainedBy: { inspector: 1 } } } }
    const workspace = { state: 'idle', phase: 'ready', archivedSessionIds: [] }, svc = { sessions: { list: { getSnapshot: () => state, subscribe: watch }, subagentAddress: () => undefined },
      workspaces: { list: { getSnapshot: () => workspace, subscribe: watch } }, uiWorkspace: { openSession() {} } }
    w.top = frame ? {} : w; w.location = { hostname }; w.crypto = { randomUUID }; const effect = cb => dispose.push(cb()), ctx = { get: k => svc[k], effect,
      inject: (keys, cb) => keys.includes('slots') ? cb({ slots: { inject() {} } }) : cb(ctx) }
    w.__ModuleLoader__ = { load: ({ factory }) => factory(() => ({ createElement() {} })).apply(ctx) }
    vm.runInNewContext(readFileSync(new URL('../plugins/dsh-task-overlay/lib/client.js', import.meta.url), 'utf8'), { window: w, document: { visibilityState: 'hidden' }, Event, clearTimeout })
    return { w, state, workspace, svc, refresh: () => { for (const f of listeners) f() }, read: () => w.__kxxyOverlaySelection?.(), close: () => dispose.forEach(fn => fn()) }
  }
  const b = browser('127.0.0.1'), first = b.read(); assert.equal(first.sessionId, 'a'); assert.equal(first, b.read())
  b.w.dispatchEvent(new Event('blur')); assert.equal(b.read(), first)
  b.state.byId.b.retainedBy.mainView = 1; b.refresh(); assert.equal(b.read(), null)
  delete b.state.byId.a.retainedBy.mainView; b.refresh(); assert.equal(b.read().sessionId, 'b'); assert.notEqual(first.selectionId, b.read().selectionId)
  b.state.byId.a.retainedBy.mainView = 1; delete b.state.byId.b.retainedBy.mainView; b.refresh(); assert.notEqual(b.read().selectionId, first.selectionId)
  b.workspace.archivedSessionIds.push('a'); assert.equal(b.read(), null); b.workspace.archivedSessionIds = []
  b.svc.sessions.subagentAddress = () => ({ parentId: 'p' }); assert.equal(b.read(), null); b.svc.sessions.subagentAddress = () => undefined
  b.state.phase = 'pending'; assert.equal(b.read(), null); b.state.phase = 'ready'; b.state.ids = ['b']; assert.equal(b.read(), null)
  b.close(); assert.equal(b.read(), undefined); assert.equal(browser('example.test').read(), undefined); assert.equal(browser('127.0.0.1', true).read(), undefined)
})

test('idle lease, scoped append-origin transcript; dense streaming drops reasoning, missing start/gaps, end and foreign Agents', t => {
  const r = rig(t), a = r.add('a'), b = r.add('b'); r.turn(b, 1); r.tick(); assert.equal(r.card(), undefined)
  r.selection('a'); a.add('user/message', user('u', text('问题'), { type: 'file', text: 'SECRET', attachment: 'SECRET' }), 'append')
  a.add('assistant/message', model('m', { type: 'reasoning', text: 'SECRET' }, text('公开'), { type: 'tool-call', arguments: 'SECRET' }), 'append')
  a.add('user/message', { ...user('hidden', text('SECRET')), source: { kind: 'context' } }, 'append'); a.add('user/message', user('copy', text('SECRET')), { op: 'replace' })
  a.add('assistant/attempt', model('failed', text('SECRET'))); a.add('tool/result', model('tool', text('SECRET')), 'append')
  a.add('assistant/message', { message: { ...model('m2',text('SECRET')).message, source: { kind: 'synthetic' } } }, 'append')
  b.add('user/message', user('private', text('SECRET')), 'append'); r.wait(b, 'foreign', 'SECRET'); r.tick()
  const c = r.chat(); assert.equal(r.card().state, 'idle'); assert.equal(c.cardId, r.card().cardId); assert.deepEqual(c.messages.map(m => m.text), ['问题', '公开']); assert.deepEqual(Object.keys(c.messages[1]).sort(), ['id','role','text'])
  r.turn(a, 3); const start = { type: 'start', attemptId: 'a:1', revision: 2, turn: 3, step: 1 }
  const chunk = (revision, index, type, val) => ({ type: 'chunk', attemptId: 'a:1', revision, index, chunk: { type, index: 0, text: val } })
  r.frame(a, chunk(1,0,'text-delta','SECRET')); r.frame(a, start); r.frame(a, chunk(3,0,'reasoning-delta','SECRET')); r.frame(a, chunk(4,1,'tool-call-delta','SECRET')); r.frame(b, chunk(5,2,'text-delta','SECRET')); r.frame(a, chunk(5,2,'text-delta','流式')); r.tick()
  assert.equal(r.chat().messages.at(-1).text, '流式'); assert.doesNotMatch(JSON.stringify(r.chat()), /SECRET/); assert.equal(r.chat().bindingId, c.bindingId)
  r.frame(a, chunk(7,4,'text-delta','SECRET')); r.tick(); assert.equal(r.chat().messages.length, 2)
  r.frame(a,{...start,revision:8}); r.frame(a,chunk(9,0,'text-delta','实时')); a.add('assistant/message',model('final',text('最终')), 'append'); r.frame(a,{type:'end',attemptId:'a:1',revision:10}); r.tick()
  assert.deepEqual(r.chat().messages.map(m=>m.text), ['问题','公开','最终'])
  for (let i=0;i<24;i++) a.add('user/message',user(`u${i}`,text('幕'.repeat(2100))), 'append'); r.tick()
  assert.equal(r.chat().messages.at(-1).id,'u23'); assert.equal(r.chat().messages.map(m=>m.text).join('').length,8000); assert.ok(r.chat().messages.every(m=>m.text.length<=2000))
})

test('only confirmed live binding receives canonical next-turn user messages; expiry, strict UUID replay, actual queue and restart recovery', t => {
  const r = rig(t), a = r.add('a'); const binding = r.selection('a'); r.tick(); const first = r.chat()
  for (const patch of [{ version:1 },{ bindingId:randomUUID() },{ owner:'other' },{ instance:randomUUID() },{ sessionId:'other' },{ at:r.state.now-1 },{ at:r.state.now+1 },{ requestId:randomUUID() }]) r.mail(first,'no',randomUUID(),patch)
  r.tick(); assert.equal(r.sends.length,0)
  const id = r.mail(first,'  真正的追问\n第二行  '); r.tick(); assert.deepEqual(r.chat().receipt,{requestId:id,status:'accepted'})
  assert.deepEqual(r.sends[0][1].content,[text('  真正的追问\n第二行  ')]); assert.deepEqual(r.sends[0][1].source,{kind:'user',rpcId:id}); assert.equal(r.chat().messages.length,0) // inbox admission is not a made-up transcript row
  r.mail(r.chat(),'different text',id.toUpperCase()); r.tick(); assert.equal(r.sends.length,1)
  for (const invalid of ['  ', 'x'.repeat(2001), ['nested']]) { r.mail(r.chat(),invalid); r.tick(); assert.equal(r.chat().receipt.status,'failed') }
  r.turn(a,1); r.tick(); r.mail(r.chat(),'x'.repeat(2000)); r.tick(); assert.equal(r.chat().receipt.status,'queued'); assert.equal(r.sends.length,2)
  const last = r.chat(); r.mail(last,'expired'); r.state.now += 4000; r.selection('a',binding); r.tick(); assert.equal(r.sends.length,2); assert.notEqual(r.card().cardId,last.cardId)
  r.dispose(); const p = r.open(); p.tick(); assert.notEqual(r.chat().instance, first.instance); r.mail(r.chat(),'repeat after restart',id); p.tick(); assert.equal(r.sends.length,2); assert.equal(r.chat().receipt.status,'accepted')
})

test('selection replacement, lost Agent, archive, profile and OS grant revoke the card/chat, never fall back to latest activity; v1 is preserved', t => {
  const r = rig(t), a = r.add('a'), b = r.add('b'); a.add('user/message',user('u',text('old transcript')),'append'); r.turn(a,1)
  r.selection('a'); r.tick(); const c = r.chat(); r.mail(c,'stale'); r.click(c,'stop-turn'); const key = r.selection('b'); r.tick()
  assert.equal(r.sends.length+r.stops.length,0); assert.equal(r.chat().bindingId,key); assert.deepEqual(r.chat().messages,[]); assert.equal(r.chat().receipt,undefined); assert.notEqual(r.card().cardId,c.cardId)
  const prev = r.chat(); r.selection('a'); r.selection('b'); r.mail(prev,'A→B→A'); r.tick(); assert.equal(r.sends.length,0); assert.notEqual(r.chat().bindingId,prev.bindingId)
  const cold = r.agents.get('b'); r.agents.delete('b'); r.mail(r.chat(),'no replacement'); r.tick(); assert.equal(r.chat(),undefined); assert.equal(r.card(),undefined); assert.equal(r.sends.length,0)
  r.agents.set('b',cold); r.tick(); assert.equal(r.card().state,'idle'); r.archived.push('b'); r.tick(); assert.equal(r.chat(),undefined); r.archived.length=0
  b.header.origin='subagent'; r.tick(); assert.equal(r.card(),undefined); delete b.header.origin; b.header.parentSession='a'; cold.owner=r.agents.get('a'); r.tick(); assert.equal(r.card(),undefined); delete cold.owner
  r.tick(); assert.equal(r.chat().sessionId,'b'); r.state.now+=4000; r.tick(); assert.equal(r.chat(),undefined); assert.equal(r.frames.size,0)
  r.selection('b'); r.tick(); r.cap({canDraw:false}); r.tick(); assert.equal(r.card(),undefined); assert.equal(r.chat(),undefined)
  r.cap(); r.tick(); assert.ok(r.chat()); rmSync(join(r.dir,'selection.json')); r.tick(); assert.equal(r.card(),undefined)
  r.cap({chatVersion:undefined}); r.tick(); assert.equal(r.card().sessionId,'other'); assert.equal(r.chat(),undefined)
})

test('stop/confirm tickets are scoped to exact turn and selected attention request; changed selection during send cancels dispatch', t => {
  const r = rig(t), a=r.add('a'), b=r.add('b'); r.turn(a,1); const key=r.selection('a'); r.tick(); const old=r.card(); r.click(old,'stop-turn'); r.turn(a,2); r.tick(); assert.equal(r.stops.length,0)
  const live=r.card(); r.click(live,'stop-turn'); r.click(live,'stop-turn'); r.tick(); assert.deepEqual(r.stops,[['a',{kind:'user'},{keepInbox:true}]])
  r.wait(a,'q'); r.state.now++; r.wait(b,'foreign','SECRET'); r.tick(); const wait=r.chat(); assert.deepEqual(wait.attention,{title:'检查请求',detail:'确认删除当前草稿'}); assert.deepEqual(wait.actions.map(x=>x.id),['answer-0','open-session'])
  r.state.now++; r.wait(a,'q','新请求'); r.click(wait,'answer-0'); r.tick(); assert.equal(r.answers.length,0); r.click(r.card(),'answer-0'); r.click(r.card(),'answer-0'); r.tick(); assert.equal(r.answers.length,1); assert.equal(r.answers[0][0].sessionId,'a'); assert.equal(r.answers[0][1],'overlay')
  const fallback=r.state.factory; r.state.factory=msg=>{ r.selection('b'); return fallback(msg) }; r.mail(r.chat(),'should not send'); r.tick(); assert.equal(r.sends.length,0); assert.equal(r.chat().sessionId,'b'); assert.equal(r.chat().receipt,undefined)
  r.selection('a',key); r.state.factory=undefined; r.tick(); r.mail(r.chat(),'no factory'); r.tick(); assert.equal(r.chat().receipt.status,'failed'); assert.equal(r.sends.length,0)
  r.state.factory=fallback; r.agents.get('a').followup=()=>{throw new Error('SECRET')}; const id=r.mail(r.chat(),'failure'); r.tick(); assert.equal(r.chat().receipt.status,'failed'); assert.doesNotMatch(JSON.stringify(r.chat()),/SECRET/); r.agents.get('a').followup=m=>r.sends.push(m); r.mail(r.chat(),'repeat',id); r.tick(); assert.equal(r.sends.length,0)
})

test('a commit-before-throw is acknowledged only with a durable user rpcId; grant revocation shreds undelivered input', t => {
  const r = rig(t), a = r.add('a'); r.selection('a'); r.tick()
  const agent = r.agents.get('a'), accept = agent.followup
  agent.followup = msg => { accept(msg); throw new Error('after durable splice') }
  const id = r.mail(r.chat(), 'committed'); r.tick(); assert.deepEqual(r.chat().receipt, { requestId: id, status: 'accepted' }); assert.equal(r.sends.length, 1)
  r.mail(r.chat(), 'repeat', id); r.tick(); assert.equal(r.sends.length, 1)
  const pending = r.mail(r.chat(), 'not submitted'); r.cap({canDraw:false}); r.tick()
  assert.equal(existsSync(join(r.dir, `chat-send-${pending}.json`)), false); assert.equal(r.sends.length, 1); assert.equal(r.chat(), undefined)
})

test('root refuses unverified recipient and official message export is resolved only from the selected engine', async t => {
  const r=rig(t); r.add('a'); r.selection('a'); r.open(0).tick(); assert.equal(r.card(),undefined); assert.equal(r.chat(),undefined)
  assert.equal(await loadMessage(r.root),undefined); const host=join(r.root,'lib','node_modules','@deepseek-ai','dsh-llm')
  put(join(host,'package.json'),{type:'module',exports:{'./message':'./message.js'}}); writeFileSync(join(host,'message.js'),'export const createUserMessage = input => ({role:"user", ...input})')
  const make=await loadMessage(r.root); assert.deepEqual(make({content:[text('hello')]}),{role:'user',content:[text('hello')]})
})
