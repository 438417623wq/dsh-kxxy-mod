window.__ModuleLoader__.load({
  id: 'dsh-kxxy-mobile',
  factory: require => {
    const KEY = 'dsh-kxxy-mobile.v1'
    const sizes = ['15', '16', '18']
    const query = '(max-width: 767px), (pointer: coarse) and (max-width: 1023px)'
    // Only style the Web client. DSH owns the grid, drawer focus, panel state
    // and the conversation editor. No nodes are moved out of the React tree.
    const rules = `
@media ${query} {
  html[data-kx-mobile] {
    --km-ink: #1e5bd6;
    --km-soft: #edf4ff;
    --km-hair: #dce6f5;
    --km-pad: clamp(10px, 3.6vw, 17px);
    -webkit-text-size-adjust: 100%;
  }
  html[data-kx-mobile] body[data-ds-dark-theme] {
    --km-ink: #a4c7ff;
    --km-soft: #1c3356;
    --km-hair: #334665;
  }
  html[data-kx-mobile] [data-sidebar-drawer] {
    min-width: 0;
    max-width: 100%;
    height: var(--km-height, 100%) !important;
    box-sizing: border-box;
    padding-top: env(safe-area-inset-top, 0px);
    padding-left: env(safe-area-inset-left, 0px);
    padding-right: env(safe-area-inset-right, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  html[data-kx-mobile] [data-sidebar-drawer] > [class*="_centerCol"],
  html[data-kx-mobile] [data-global-panel],
  html[data-kx-mobile] [data-conversation-content],
  html[data-kx-mobile] [data-plugin-body] {
    min-width: 0;
    max-width: 100%;
  }
  html[data-kx-mobile] [data-sidebar-drawer="true"] > [class*="_sidebarCol"] {
    max-width: calc(100vw - 32px);
    border-radius: 0 20px 20px 0;
    overflow: hidden;
  }
  html[data-kx-mobile] [data-sidebar-scrollport],
  html[data-kx-mobile] [data-plugin-scroll-list],
  html[data-kx-mobile] [data-conversation-scroll] {
    overscroll-behavior-y: contain;
    scroll-padding-block: 12px;
    -webkit-overflow-scrolling: touch;
  }
  html[data-kx-mobile] [data-sidebar-scrollport] nav button[class*="_panelRow"],
  html[data-kx-mobile] [data-shortcut-modal="sidebar"] [class*="_newSessionRow"] button,
  html[data-kx-mobile] [data-plugin-package] > button {
    min-height: 44px;
    border-radius: 12px;
    touch-action: manipulation;
  }
  html[data-kx-mobile] [data-sidebar-scrollport] [data-row-key] {
    min-height: 40px;
    border-radius: 10px;
  }
  html[data-kx-mobile] [data-sidebar-opener],
  html[data-kx-mobile] [data-sidebar-toggle] {
    min-width: 38px;
    min-height: 38px;
    touch-action: manipulation;
    border-radius: 12px;
    color: var(--km-ink);
    background: var(--km-soft);
  }
  html[data-kx-mobile] [data-shell-leading] { top: 5px; left: 7px }
  html[data-kx-mobile] [data-sidebar-scrollport] button:active,
  html[data-kx-mobile] [data-plugin-package] > button:active {
    background: var(--km-soft);
  }
  html[data-kx-mobile] [data-conversation-scroll] :is(p,li,blockquote) {
    font-size: var(--km-size,16px);
    line-height: 1.72;
    overflow-wrap: anywhere;
    word-break: normal;
  }
  html[data-kx-mobile] [data-conversation-scroll] :is(img,video,canvas:not([data-home-whale])) {
    max-width: 100%;
    object-fit: contain;
  }
  html[data-kx-mobile] [data-conversation-scroll] :is(pre,table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    font-size: .93em;
    -webkit-overflow-scrolling: touch;
  }
  html[data-kx-mobile] [data-conversation-scroll] pre code { white-space: pre; overflow-wrap: normal }
  html[data-kx-mobile] [data-conversation-scroll] td { min-width: 5em; overflow-wrap: anywhere }
  html[data-kx-mobile] [data-composer-seat] { max-width: 100%; min-width: 0 }
  html[data-kx-mobile] [data-composer-card] {
    border-radius: 21px;
    border: 1px solid var(--km-hair);
    box-shadow: 0 4px 16px rgba(31,71,138,.07);
    box-sizing: border-box;
  }
  html[data-kx-mobile] [data-composer-card]:focus-within {
    border-color: var(--km-ink);
    box-shadow: 0 0 0 2px rgba(69,132,255,.12);
  }
  html[data-kx-mobile] [data-input-scroll] { max-height: min(32vh,220px); overscroll-behavior: contain }
  html[data-kx-mobile] [data-composer-input],
  html[data-kx-mobile] [data-composer-placeholder] { font-size: 16px; line-height: 1.55; overflow-wrap: anywhere }
  html[data-kx-mobile] [data-composer-card] > [class$="_row"] {
    gap: 6px; min-height: 46px; flex-wrap: wrap; height: auto;
  }
  html[data-kx-mobile] [data-composer-card] [class*="_trailing"] { margin-left: auto; min-width: 0; max-width: 100% }
  html[data-kx-mobile] [data-composer-card] [class*="_standardControls"] { min-width: 0; max-width: 40vw }
  html[data-kx-mobile] [data-composer-card] button { touch-action: manipulation; min-height: 34px }
  html[data-kx-mobile] [data-composer-card] button[class*="_primary"] { min-width: 36px; min-height: 36px }
  html[data-kx-mobile] [data-plugin-header-part="title"],
  html[data-kx-mobile] [data-plugin-row] { min-width: 0; overflow-wrap: anywhere }
  html[data-kx-mobile] [data-plugin-toolbar] button { min-height: 36px; min-width: 36px }
  html[data-kx-mobile] [role="dialog"]:not([data-shortcut-modal="sidebar"]) {
    max-width: calc(100vw - 2 * var(--km-pad));
    max-height: calc(var(--km-height,100vh) - 2 * var(--km-pad));
    box-sizing: border-box;
  }
  html[data-kx-mobile] [role="dialog"] :is(input:not([type=checkbox]):not([type=radio]),textarea),
  html[data-kx-mobile] [data-plugin-panel] input { font-size: 16px }
  html[data-kx-mobile] [role="menu"] { max-width: calc(100vw - 18px); overflow-wrap: anywhere }
  html[data-kx-mobile] [role="menuitem"] { min-height: 41px; touch-action: manipulation }
}
@media (max-width: 370px), (max-height: 480px) and (pointer: coarse) {
  html[data-kx-mobile] [data-composer-seat] [class*="_heroWorkspaceRow"] { padding-inline: 10px; gap: 6px }
  html[data-kx-mobile] [data-composer-card] [class*="_tools"] { gap: 3px }
  html[data-kx-mobile] [data-plugin-row] [class*="_rowLine"] { flex-wrap: wrap; gap: 8px }
  html[data-kx-mobile] [data-conversation-scroll] { scroll-padding-bottom: 6px }
}`
    function readPreferences() {
      try {
        const prefs = JSON.parse(localStorage.getItem(KEY))
        return { size: sizes.includes(prefs?.size) ? prefs.size : '16', swipe: prefs?.swipe === true }
      } catch { return { size: '16', swipe: false } }
    }

    function apply(ctx) {
      const prefs = readPreferences()
      const root = document.documentElement
      function registerSettings(child) {
        const name = 'plugins.bundle.settings'
        child.slots.inject(name, () => child.slots.register({ name, id: 'kxxy-mobile-layout' }, ({ subject }) => {
          if (subject?.kind !== 'bundle' || subject.pkg.name !== 'dsh-kxxy-mobile') return null
          const h = require('react').createElement
          function save() {
            root.style.setProperty('--km-size', prefs.size + 'px')
            try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* ephemeral preferences */ }
          }
          const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: 12 }
          return h('section', { 'data-kxxy-mobile-settings': '', style: { padding: '8px 16px', borderRadius: 16, background: 'rgba(74,133,247,.08)' } },
            h('label', { style: row }, '对话正文字号', h('select', { defaultValue: prefs.size, style: { font: 'inherit', minHeight: 36 },
              onChange: event => { prefs.size = event.target.value; save() }
            }, ...sizes.map((n,i) => h('option', { key: n, value: n }, ['紧凑','标准','大字'][i])))),
            h('label', { style: row }, '从左侧向右滑打开侧栏', h('input', { type: 'checkbox', defaultChecked: prefs.swipe,
              onChange: event => { prefs.swipe = event.target.checked; save() } })))
        }))
      }
      ctx.inject(['slots'], registerSettings)
      ctx.effect(() => {
        const sheet = document.createElement('style')
        sheet.dataset.kxxyReader = ''
        sheet.textContent = rules
        document.head.appendChild(sheet)
        const screen = window.matchMedia(query)
        const viewport = window.visualViewport
        let pending = 0, origin = null
        function update() {
          pending = 0
          if (!screen.matches) {
            delete root.dataset.kxMobile
            root.style.removeProperty('--km-height')
            root.style.removeProperty('--km-size')
            return
          }
          root.dataset.kxMobile = 'active'
          root.style.setProperty('--km-size', prefs.size + 'px')
          // Avoid double subtraction when Android adjustResize has already resized the window.
          const edit = document.activeElement?.matches('input, textarea, [contenteditable="true"]')
          if (edit && viewport && viewport.scale === 1 && innerHeight - viewport.height > 80) {
            root.style.setProperty('--km-height', Math.round(viewport.height) + 'px')
          } else root.style.removeProperty('--km-height')
        }
        function schedule() { if (!pending) pending = requestAnimationFrame(update) }
        function start(event) {
          origin = null
          if (!screen.matches || !prefs.swipe || event.touches.length !== 1) return
          const el = event.target
          const frame = el.closest?.('[data-sidebar-drawer="true"][data-sidebar-collapsed="true"]')
          if (!frame || document.querySelector('[aria-modal="true"]') || el.closest('input,button,a,textarea,[contenteditable],pre,table,[role="slider"],[data-dockkit-pane]')) return
          const t = event.touches[0]
          if (t.clientX < 22 || t.clientX > 60) return
          for (let p = el; p && p !== frame; p = p.parentElement) {
            if (p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(p).overflowX)) return
          }
          origin = { x: t.clientX, y: t.clientY, id: t.identifier, time: event.timeStamp, frame }
        }
        function cancel() { origin = null }
        function finish(event) {
          const from = origin, to = event.changedTouches[0]
          cancel()
          if (!from || !to || from.id !== to.identifier || event.timeStamp - from.time > 520 ||
              !from.frame.isConnected || from.frame.dataset.sidebarCollapsed !== 'true') return
          if (to.clientX - from.x > 68 && Math.abs(to.clientY - from.y) < 34) ctx.get('layout')?.toggleSidebar()
        }
        const listeners = [[window,'resize',schedule], [viewport,'resize',schedule], [document,'focusin',schedule],
          [document,'focusout',schedule], [document,'touchstart',start], [document,'touchend',finish], [document,'touchcancel',cancel]]
        for (const [target,event,handler] of listeners) target?.addEventListener(event, handler, { passive:true })
        screen.addListener(schedule)
        update()
        return () => {
          for (const [target,event,handler] of listeners) target?.removeEventListener(event,handler)
          screen.removeListener(schedule)
          if (pending) cancelAnimationFrame(pending)
          sheet.remove()
          delete root.dataset.kxMobile
          root.style.removeProperty('--km-height')
          root.style.removeProperty('--km-size')
        }
      }, 'Kxxy mobile layout')
    }
    return { apply }
  }
})
