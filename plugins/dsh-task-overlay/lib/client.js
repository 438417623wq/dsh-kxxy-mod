window.__ModuleLoader__.load({
  id: 'dsh-task-overlay',
  factory: require => {
    // Track the unique session retained by the main conversation.
    // mainView counts belong to this Client generation. The saved selection is only a restore hint.
    function reportSelection(ctx) {
      if (window !== window.top || !['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) return () => {}
      let value = null, closed = false
      const disposes = []
      const changed = () => window.dispatchEvent(new Event('kxxy-overlay-selection-changed'))
      function resolve() {
        if (closed) return null
        const sessions = ctx.get('sessions'), list = sessions?.list.getSnapshot()
        const ws = ctx.get('workspaces')?.list.getSnapshot()
        if (typeof ctx.get('uiWorkspace')?.openSession !== 'function' || list?.phase !== 'ready' || ws?.phase !== 'ready' || ws.state !== 'idle' ||
            !Array.isArray(ws.archivedSessionIds) || !Array.isArray(list.ids) || !list.byId) return null
        const rows = Object.values(list.byId).filter(r => r?.retainedBy?.mainView > 0)
        const row = rows[0], id = row?.id
        return rows.length === 1 && typeof id === 'string' && id.trim() && id.length <= 256 && !/[\p{Cc}\p{Cf}]/u.test(id) &&
          list.byId[id] === row && row.origin === undefined && list.ids.includes(id) && !ws.archivedSessionIds.includes(id) &&
          sessions.subagentAddress(id) === undefined ? id : null
      }
      function read() {
        try {
          const id = resolve()
          if (id !== (value?.sessionId ?? null)) {
            let selectionId
            if (id) {
              if (window.crypto.randomUUID) selectionId = window.crypto.randomUUID()
              else { // Older WebViews still expose cryptographic getRandomValues on loopback.
                const b = window.crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128
                const hex = Array.from(b, n => n.toString(16).padStart(2, '0')).join('')
                selectionId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
              }
            }
            value = id ? Object.freeze({ sessionId: id, selectionId }) : null
          }
        } catch { value = null }
        return value
      }
      function refresh() { const previous = value; if (read() !== previous) changed() }
      window.__kxxyOverlaySelection = read
      for (const key of ['sessions', 'workspaces']) {
        const list = ctx.get(key)?.list
        if (list?.subscribe) disposes.push(list.subscribe(refresh))
      }
      refresh()
      function close() {
        closed = true; value = null
        if (window.__kxxyOverlaySelection === read) { delete window.__kxxyOverlaySelection; changed() }
        for (const off of disposes.splice(0)) off()
        window.removeEventListener('pagehide', close)
      }
      window.addEventListener('pagehide', close)
      return close
    }
    return {
      apply(ctx) {
        // Register only on the local Android WebView. MainActivity also checks
        // the committed document, window focus and a real top-level gesture.
        if (window === window.top && window.location.origin === 'http://127.0.0.1:3080' &&
            window.location.pathname === '/' && /Android.*(?:; wv\)|Version\/4\.0)/i.test(window.navigator?.userAgent || '')) {
          ctx.inject(['slots'], child => {
            const name = 'plugins.bundle.settings'
            child.slots.inject(name, () => child.slots.register({
              name, id: 'kxxy-task-overlay-settings',
            }, ({ subject }) => {
              if (subject?.kind !== 'bundle' || subject.pkg.name !== 'dsh-task-overlay') return null
              const h = require('react').createElement
              return h('button', {
                type: 'button', 'data-kxxy-overlay-settings': '',
                style: { display: 'flex', alignItems: 'center', textAlign: 'left', width: '100%',
                  font: 'inherit', color: 'inherit', background: 'rgba(82,138,248,.09)',
                  border: '1px solid rgba(82,138,248,.2)', borderRadius: 15, padding: '14px 16px', gap: 12 },
                onClick: event => {
                  if (event.isTrusted) window.location.href = 'kxxy://run/overlay?owner=dsh-task-overlay&on=1'
                },
              }, h('span', { style: { flex: 1 } }, h('strong', null, '任务小窗设置'),
                 h('span', { style: { display: 'block', fontSize: 13, marginTop: 4, opacity: .8 } },
                   '后台显示、悬浮窗权限、大小与位置')), h('span', { 'aria-hidden': true }, '›'))
            }))
          })
        }
        ctx.inject(['sessions', 'workspaces', 'uiWorkspace'], child => {
          child.effect?.(() => reportSelection(child), 'task-overlay: trusted main WebView selection')
        })
        ctx.effect(() => {
          let notice, timer
          function dismiss() { clearTimeout(timer); notice?.remove(); notice = undefined }
          function hint(id, reason) {
            dismiss()
            notice = document.createElement('div')
            notice.setAttribute('role', 'status')
            notice.style.cssText = 'position:fixed;bottom:1rem;left:1rem;right:1rem;z-index:10000;margin:auto;max-width:36rem;background:#252a31;color:white;border-radius:.5rem;padding:1rem;overflow-wrap:anywhere;pointer-events:none'
            notice.textContent = `${reason}。请在主对话会话列表中手动选择原会话：${id}`
            document.body?.appendChild(notice)
            timer = setTimeout(dismiss, 7000)
          }
          function open(event) {
            const id = event.detail?.sessionId
            if (typeof id !== 'string' || !id.length || id.length > 256 || /[\u0000-\u001f\u007f]/.test(id)) return
            try {
              const sessions = ctx.get('sessions')?.list?.getSnapshot(), ws = ctx.get('workspaces')?.list?.getSnapshot()
              const ui = ctx.get('uiWorkspace')
              if (!ui || typeof ui.openSession !== 'function' || !sessions || !ws || ws.phase === 'pending' || sessions.phase === 'pending') {
                hint(id, '会话列表尚未就绪'); return
              }
              if (ws.state === 'error' || !Array.isArray(ws.archivedSessionIds) || ws.archivedSessionIds.includes(id) || !sessions.ids?.includes(id)) {
                hint(id, '会话不可用或已归档'); return
              }
              // Official dsh-client-ui-schedule uses this exact guarded selection (no route or DOM guessing).
              ui.openSession(id)
              event.preventDefault() // synchronous ACK of navigation initiation to the native retry loop
              dismiss()
            } catch { hint(id, '当前客户端不能自动定位') }
          }
          window.addEventListener('kxxy-overlay-session', open)
          window.dispatchEvent(new Event('kxxy-overlay-ready'))
          return () => { window.removeEventListener('kxxy-overlay-session', open); dismiss() }
        }, 'task-overlay: native session handoff')
      },
    }
  },
})
