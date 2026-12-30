import assert from 'node:assert/strict'
import { randomUUID, webcrypto } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createContext, Script } from 'node:vm'

// Exercise the shipped HTML, not a reimplementation of its rendering or request logic.
const entry = new URL('../plugins/dsh-task-overlay/mini/index.html', import.meta.url)
const html = readFileSync(entry, 'utf8')
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([, attrs, js]) => {
  assert.doesNotMatch(attrs, /\bsrc\s*=/i, 'fixture only loads local inline scripts')
  return new Script(js, { filename: entry.pathname })
})
assert.ok(scripts.length, 'missing mini page script')

// Only the DOM operations this small, static page needs. Fail rather than silently
// treating an HTML sink as text, or letting getElementById fabricate a missing control.
class Element extends EventTarget {
  constructor(tag, attrs = '') {
    super(); this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null
    this.id = /\bid="([^"]+)"/.exec(attrs)?.[1]; this.value = ''; this.text = ''
    this.hidden = /\shidden\b/i.test(attrs); this.disabled = /\sdisabled\b/i.test(attrs)
    this.readOnly = /\sreadonly\b/i.test(attrs); this.className = ''; this.attrs = new Map()
    this.clientHeight = this.scrollHeight = 100; this.scrollTop = 0
  }
  get firstChild() { return this.children[0] ?? null }
  get nextSibling() { const a = this.parentNode?.children; return a?.[a.indexOf(this) + 1] ?? null }
  get textContent() { return this.text + this.children.map(n => n.textContent).join('') }
  set textContent(value) { for (const n of this.children) n.parentNode = null; this.children = []; this.text = String(value) }
  set innerHTML(_) { assert.fail('page wrote innerHTML instead of plain text') }
  set outerHTML(_) { assert.fail('page wrote outerHTML instead of plain text') }
  insertAdjacentHTML() { assert.fail('page called insertAdjacentHTML instead of rendering plain text') }
  setAttribute(k, v) { this.attrs.set(k, String(v)) }
  remove() { if (this.parentNode) { const a = this.parentNode.children; a.splice(a.indexOf(this), 1); this.parentNode = null } }
  insertBefore(n, ref) {
    assert.ok(ref === null || ref.parentNode === this, 'insertBefore anchor must be a child')
    if (n !== ref) { n.remove(); this.children.splice(ref ? this.children.indexOf(ref) : this.children.length, 0, n); n.parentNode = this }
    return n
  }
  appendChild(n) { return this.insertBefore(n, null) }
  click() {
    for (let n = this; n; n = n.parentNode) assert.ok(!n.hidden, 'cannot tap a hidden control')
    if (!this.disabled) { const e = new Event('click'); this.dispatchEvent(e); this.onclick?.(e) }
  }
}

function page(t) {
  const body = new Element('body'), stack = [body], raw = []
  const markup = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  for (const [token, close, tag, attrs, text] of markup.matchAll(/<(\/?)([\w-]+)([^>]*)>|([^<]+)/g)) {
    if (text) { stack.at(-1).text += text; continue }
    if (close) { assert.equal(stack.pop().tagName, tag.toUpperCase()); continue }
    const n = stack.at(-1).appendChild(new Element(tag, attrs))
    if (!/^(?:br|input|hr|img)$/i.test(tag) && !token.endsWith('/>')) stack.push(n)
  }
  assert.equal(stack.length, 1)
  function find(id, n = body) {
    if (n.id === id) return n
    for (const child of n.children) { const found = find(id, child); if (found) return found }
    return null
  }
  const get = id => { const n = find(id); assert.ok(n, `page lacks #${id}`); return n }
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const ctx = createContext({ document: { getElementById: find, createElement: tag => new Element(tag) },
    crypto: webcrypto, setTimeout, clearTimeout, DshMini: { postMessage: value => raw.push(value) } })
  ctx.window = ctx
  for (const script of scripts) script.runInContext(ctx, { timeout: 1000 })
  assert.equal(typeof ctx.renderConversation, 'function'); assert.equal(typeof ctx.renderDraft, 'function')
  return { get, body, render: c => ctx.renderConversation(c), draft: text => ctx.renderDraft(text),
    posts: () => raw.map(s => { assert.equal(typeof s, 'string'); return JSON.parse(s) }) }
}

const identity = () => ({ instance: randomUUID(), bindingId: randomUUID(), sessionId: randomUUID() })
const snapshot = (patch = {}) => ({ ...identity(), version: 2, owner: 'dsh-task-overlay', cardId: randomUUID(),
  title: '测试会话', status: 'idle', updatedAt: 1234, messages: [], actions: [], ...patch })
const row = (id, role, text) => ({ id, role, text })
const literal = '<strong data-test="literal">这是原样文字</strong> &amp;\n第二行'
const rows = p => p.get('history').children.map(n => n.textContent)
const receipt = (p, c, requestId, status, detail) => p.render({ ...c, receipt: { requestId, status, detail } })
const bound = ({ instance, bindingId, sessionId }) => ({ instance, bindingId, sessionId })
function send(p, c, text) {
  p.draft(text); assert.equal(p.get('send').disabled, false); p.get('send').click()
  const cmd = p.posts().at(-1)
  assert.match(cmd?.requestId ?? '', /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i)
  assert.deepEqual(cmd, { ...bound(c), type: 'send', requestId: cmd.requestId, text })
  return cmd.requestId
}

test('新消息按顺序显示；标记、实体、换行保持纯文本', t => {
  const p = page(t), c = snapshot(); p.render(c)
  assert.equal(p.get('empty').hidden, false)
  const a = row('q', 'user', literal), b = row('reply', 'assistant', '新答复')
  p.render({ ...c, messages: [a] }); p.render({ ...c, messages: [a, b] })
  assert.deepEqual(rows(p), [literal, '新答复']); assert.equal(p.get('empty').hidden, true)
  assert.equal(p.get('history').firstChild.children.length, 0); assert.deepEqual(p.posts(), [])
})

test('stream 增量复用已有消息行和输入框，不改未发送草稿', t => {
  const p = page(t), c = snapshot({ status: 'running' }), q = row('q', 'user', '问题')
  const update = text => p.render({ ...c, messages: [q, row('stream-1', 'assistant', text)] })
  update('起'); p.draft('未发送的\n原生草稿')
  const [first, live] = p.get('history').children, draft = p.get('draft')
  for (const text of ['起步', '起步\n已完成']) {
    update(text); assert.deepEqual(rows(p), ['问题', text])
    assert.equal(p.get('history').children[0], first); assert.equal(p.get('history').children[1], live)
    assert.equal(p.get('draft'), draft); assert.equal(draft.value, '未发送的\n原生草稿')
  }
  assert.deepEqual(p.posts(), [])
})

test('只读草稿点击只打开原生编辑；回填不会自行发送，空白不可发送', t => {
  const p = page(t), c = snapshot(), draft = p.get('draft')
  p.draft('过早回填'); draft.click(); assert.equal(draft.value, ''); assert.deepEqual(p.posts(), [])
  p.render(c); assert.equal(draft.readOnly, true); assert.equal(draft.disabled, false)
  draft.click(); assert.deepEqual(p.posts(), [{ ...bound(c), type: 'edit' }])
  p.draft(literal); assert.equal(draft.value, literal); assert.equal(p.get('send').disabled, false)
  p.draft('   '); assert.equal(p.get('send').disabled, true); p.get('send').click()
  assert.equal(p.posts().length, 1)
})

test('提交按原生草稿原样发送，不裁掉首尾空格或换行', t => {
  const p = page(t), c = snapshot(); p.render(c); send(p, c, '  第一行\n第二行  ')
})

test('重复点击、stale 回执及回执超时均不会重送或清除草稿', t => {
  const p = page(t), c = snapshot(); p.render(c); const id = send(p, c, '等候回执')
  const button = p.get('send'); assert.equal(button.disabled, true); button.click()
  receipt(p, c, randomUUID(), 'accepted'); button.click()
  assert.equal(p.get('draft').value, '等候回执'); assert.equal(button.disabled, true)
  t.mock.timers.tick(60_000); assert.match(p.get('notice').textContent, /未收到|核对/)
  assert.equal(p.get('draft').value, '等候回执')
  button.click(); assert.equal(p.posts().length, 1); assert.equal(button.disabled, true)
  receipt(p, c, id, 'accepted'); assert.equal(p.get('draft').value, '')
})

test('failed 保留原文及错误；仅主动重试另开 requestId，迟到回执不清草稿', t => {
  const p = page(t), c = snapshot(); p.render(c); const first = send(p, c, '原文')
  receipt(p, c, first, 'failed', literal); assert.equal(p.get('draft').value, '原文')
  p.draft('原文'); assert.equal(p.get('notice').textContent, literal)
  assert.equal(p.get('send').disabled, false); assert.equal(p.posts().length, 1)
  const retry = send(p, c, '原文'); assert.notEqual(retry, first)
  receipt(p, c, first, 'accepted'); assert.equal(p.get('draft').value, '原文'); assert.equal(p.get('send').disabled, true)
  receipt(p, c, retry, 'accepted'); assert.equal(p.get('draft').value, '')
})

for (const [status, notice] of [['accepted', /受理/], ['queued', /排队/]]) {
  test(`${status} 只清已提交的原稿，不覆盖后来编辑的草稿`, t => {
    const p = page(t), c = snapshot({ status: status === 'queued' ? 'running' : 'idle' }); p.render(c)
    const id = send(p, c, '第一稿'); receipt(p, c, id, status)
    assert.equal(p.get('draft').value, ''); p.draft(''); assert.match(p.get('notice').textContent, notice)
    const next = send(p, c, '第二稿'); p.draft('第三稿'); receipt(p, c, next, status)
    assert.equal(p.get('draft').value, '第三稿'); assert.equal(p.get('send').disabled, false); assert.equal(p.posts().length, 2)
  })
}

test('待确认和停止各绑定当前动作与 cardId；双击不会重复响应', t => {
  const p = page(t), waiting = snapshot({ status: 'waiting', attention: { title: literal, detail: '须确认' }, actions: [
    { id: 'answer-0', label: '拒绝' }, { id: 'answer-1', label: literal }, { id: 'open-session', label: '打开' }] })
  p.render(waiting); assert.equal(p.get('approval').hidden, false); assert.equal(p.get('stop').hidden, true)
  assert.equal(p.get('subject').textContent, literal); assert.equal(p.get('reason').textContent, '须确认')
  const choices = p.get('choices'); assert.deepEqual(choices.children.map(n => n.textContent), ['拒绝', literal])
  choices.children[1].click(); choices.children[0].click()
  const answer = { ...bound(waiting), type: 'action', cardId: waiting.cardId, actionId: 'answer-1' }
  assert.deepEqual(p.posts(), [answer])
  const running = { ...waiting, cardId: randomUUID(), status: 'running', attention: undefined, actions: [{ id: 'stop-turn', label: '停止' }] }
  p.render(running); assert.equal(p.get('approval').hidden, true); assert.equal(choices.children.length, 0)
  const stop = p.get('stop'); assert.equal(stop.hidden, false); stop.click(); stop.click()
  assert.deepEqual(p.posts(), [answer, { ...bound(running), type: 'action', cardId: running.cardId, actionId: 'stop-turn' }])
})

for (const field of ['sessionId', 'bindingId', 'instance']) {
  test(`切换 ${field} 清除旧内容、待回执和草稿；新编辑请求不复用旧绑定`, t => {
    const p = page(t), old = snapshot({ messages: [row('old', 'user', '上一会话的消息')], status: 'waiting',
      attention: { title: '上一卡片', detail: '上一详情' }, actions: [{ id: 'answer-0', label: '旧选项' }] })
    p.render(old); const stale = send(p, old, '上一会话草稿')
    const next = { ...old, [field]: randomUUID(), cardId: randomUUID(), messages: [], status: 'idle', actions: [], attention: undefined }
    p.render(next); assert.deepEqual(rows(p), []); assert.equal(p.get('draft').value, ''); assert.equal(p.get('empty').hidden, false)
    assert.doesNotMatch(p.body.textContent, /上一会话的消息|上一卡片|上一详情|旧选项/)
    assert.equal(p.get('approval').hidden, true); assert.equal(p.get('notice').textContent, '')
    p.get('draft').click(); assert.deepEqual(p.posts().at(-1), { ...bound(next), type: 'edit' })
    const id = send(p, next, '新草稿'); assert.notEqual(id, stale)
    receipt(p, next, stale, 'queued'); assert.equal(p.get('draft').value, '新草稿'); assert.equal(p.get('send').disabled, true)
    receipt(p, next, id, 'accepted'); assert.equal(p.get('draft').value, '')
  })
}
