import { createRequire } from 'node:module'
import { isAbsolute, join, relative, sep } from 'node:path'
import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { HEARTBEAT_MS, OWNER, publisher } from './ipc.js'
import { mainSource } from './main.js'
import { conversationSource } from './conversation.js'

export const name = OWNER

// The optional plugin lives in profile/node_modules, not next to the built-in host.
// Resolve the host's public export in the engine package tree; never import an
// identically named package from cwd, NODE_PATH or a user workspace.
async function loadEngineExport(root, pkg, entry, symbol) {
  for (const base of [join(root, 'lib'), root]) {
    try {
      const modules = realpathSync(join(base, 'node_modules')), host = realpathSync(join(modules, pkg))
      const within = relative(modules, host)
      if (!within || isAbsolute(within) || within === '..' || within.startsWith(`..${sep}`)) continue
      const resolved = createRequire(join(base, 'overlay-resolver.cjs')).resolve(entry)
      const file = realpathSync(resolved), rel = relative(host, file)
      if (!rel || isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) continue
      const fn = (await import(pathToFileURL(file).href))[symbol]
      if (typeof fn === 'function') return fn
    } catch { /* Missing official export: do not synthesize a fallback command. */ }
  }
}
export const loadAnswer = root => loadEngineExport(root, 'kxxy-host', 'kxxy-host/attention', 'answerActive')
export const loadMessage = root => loadEngineExport(root, '@deepseek-ai/dsh-llm', '@deepseek-ai/dsh-llm/message', 'createUserMessage')

export function apply(ctx) {
  const root = process.env.KXXY_ENGINE_ROOT, home = process.env.DSH_HOME
  if (!root || !home || !isAbsolute(root) || !isAbsolute(home)) return
  let services, source, conversation, answer, factory
  const releaseChat = () => { conversation?.dispose(); conversation = undefined }
  const release = () => { source?.dispose(); source = undefined; releaseChat() }
  const p = publisher({ root, profile: join(home, 'profiles', 'web'), getAnswer: () => answer,
    getMain: () => source ?? (services ? (source = mainSource(services)) : undefined),
    getChat: () => conversation ?? (services ? (conversation = conversationSource(services, () => factory)) : undefined),
    inactiveChat: releaseChat, inactive: release })
  ctx.inject(['sessions', 'agents'], child => {
    child.effect(() => {
      services = child
      return () => { if (services === child) { services = undefined; release() } }
    }, 'task-overlay: main session services')
  })
  ctx.effect(() => {
    let disposed = false
    loadAnswer(root).then(fn => { if (!disposed) answer = fn })
    loadMessage(root).then(fn => { if (!disposed) factory = fn })
    p.tick()
    const timer = setInterval(p.tick, HEARTBEAT_MS)
    timer.unref?.()
    return () => { disposed = true; clearInterval(timer); p.dispose() }
  }, 'task-overlay: native card lease')
}
