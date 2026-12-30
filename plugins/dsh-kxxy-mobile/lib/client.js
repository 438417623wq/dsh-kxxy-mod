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
  /* Keep the native drawer, tabs, workspace files, session panel and menu.
     DSH reserves space for a 28px opener even when we enlarge it. */
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] {
    padding: 5px 8px 0;
    min-height: 0;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_titleRow"] {
    min-height: 42px;
    padding-inline-start: max(0px, calc(var(--dsh-frame-leading-clearance, 0px) + 2px));
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_titleCluster"] {
    --title-cluster-fade: 4px;
    gap: 5px;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_crumbCurrent"] {
    font-size: 15px; font-weight: 600; min-width: 0;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_headerActions"] {
    max-width: 54%; gap: 4px; overflow-x: auto; overscroll-behavior-x: contain;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_headerActions"] > * { flex: none }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_headerUtilities"] { margin-left: 4px; gap: 0 }
  html[data-kx-mobile] [data-conversation-header-corner] { margin: 0 0 0 3px }
  html[data-kx-mobile] [class*="_headerBlank"] [data-conversation-header-corner] { margin-left: auto }
  html[data-kx-mobile] [data-conversation-header-corner] [data-sidebar-right-expand] {
    min-width: 38px; min-height: 38px;
    color: var(--km-ink); background: var(--km-soft); border-radius: 12px;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] :is([class$="_headerUtilities"],[data-conversation-header-corner]) button,
  html[data-kx-mobile] [data-sidebar-right-panel="fullscreen"] [data-dockkit-strip-chrome] button {
    min-height: 38px; min-width: 38px; touch-action: manipulation;
  }
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_tabs"] {
    margin: 0; gap: 8px; padding-inline-start: 6px; align-items: center;
  }
  html[data-kx-mobile] [data-conversation-tabs] { gap: 4px }
  html[data-kx-mobile] [data-conversation-tabs] button {
    margin: 0; padding: 0 12px; min-height: 36px; touch-action: manipulation;
  }
  html[data-kx-mobile] [data-conversation-tabs] [class*="_tabActive"] { color: var(--km-ink) }
  html[data-kx-mobile] [data-conversation-tabs] + span button { min-width: 36px; min-height: 36px; margin: 0 }
  html[data-kx-mobile] [data-session-panel="overlay"] {
    max-width: calc(100% - 12px); max-height: calc(100% - 20px); overflow-y: auto;
  }

  /* DSH measures this scrollport and virtualizes turns. Keep both the
     messages and the composer in their original flow. */
  html[data-kx-mobile] [data-conversation-variant="main"] {
    --dsh-composer-side-clearance: var(--km-pad);
  }
  html[data-kx-mobile] [data-conversation-variant="main"] > [data-conversation-scroll] {
    margin-right: 0; scrollbar-gutter: auto;
  }
  html[data-kx-mobile] [data-conversation-variant="main"] [class$="_scroll"] > [data-chat-flow] {
    min-width: 0;
  }
  html[data-kx-mobile] [data-conversation-variant="main"] [data-chat-aside] + div > [class$="_scroll"] {
    padding: 14px calc(var(--km-pad) + 3px);
  }
  html[data-kx-mobile] [data-chat-flow-kind] :is([class$="_markdown"], [data-message-bubble]) {
    font-size: var(--km-size,16px);
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  html[data-kx-mobile] [data-chat-flow-kind] [class$="_markdown"] :is(p,li,blockquote) {
    font-size: var(--km-size,16px); line-height: 1.68; overflow-wrap: anywhere; word-break: normal;
  }
  html[data-kx-mobile] [data-chat-flow-kind="user"] [data-message-bubble] {
    background: var(--km-soft); border-radius: 18px 18px 6px 18px; padding: 10px 14px;
  }
  html[data-kx-mobile] [data-chat-flow-kind] :is(h1,h2,h3,h4,h5,h6,a,[class$="_turnErrorMessage"]) {
    overflow-wrap: anywhere;
  }
  html[data-kx-mobile] [data-chat-flow-kind] :is(img,video,canvas) { max-width: 100%; object-fit: contain }
  html[data-kx-mobile] [data-chat-flow-kind] :is(pre,[class*="_tableScroll"]) {
    box-sizing: border-box; max-width: 100%; overflow-x: auto;
    overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch;
  }
  html[data-kx-mobile] [data-chat-flow-kind] [class*="_tableScroll"] :is(th,td) {
    font-size: max(14px, calc(var(--km-size,16px) - 1px)); min-width: 4.5em;
    padding: 9px 12px; overflow-wrap: anywhere;
  }
  html[data-kx-mobile] [data-chat-flow-kind] .md-code-block {
    min-width: 0; max-width: 100%; border-radius: 14px;
  }
  html[data-kx-mobile] [data-chat-flow-kind] .md-code-block pre {
    padding-inline: 13px; font-size: max(13px, calc(var(--km-size,16px) - 2px)); line-height: 1.55;
  }
  html[data-kx-mobile] [data-code-block-banner] { padding-inline: 12px; min-height: 42px }
  html[data-kx-mobile] [data-code-block-banner] button,
  html[data-kx-mobile] [data-chat-flow] [data-clock] button {
    min-width: 35px; min-height: 35px; touch-action: manipulation;
  }
  html[data-kx-mobile] [data-chat-flow] [data-clock] { flex-wrap: wrap; row-gap: 2px; height: auto }
  html[data-kx-mobile] [data-chat-flow] :is([data-turn-process],[data-disclosure-row][data-expandable=true]) {
    min-height: 36px; max-width: 100%; touch-action: manipulation;
  }
  html[data-kx-mobile] [data-chat-flow] [data-turn-process] { color: var(--km-ink) }

  /* Approval details can be long. Keep both native choices reachable. */
  html[data-kx-mobile] [data-approval-key] { padding: 6px var(--km-pad) 10px; min-width: 0 }
  html[data-kx-mobile] [data-approval-scroll] {
    min-width: 0; max-height: min(260px, calc(var(--km-height, 100vh) * .34));
    overscroll-behavior: contain; overflow-wrap: anywhere; padding-inline: 12px;
  }
  html[data-kx-mobile] [data-approval-key] :is([class$="_actionRow"],[class$="_actions"]) {
    max-width: 100%; gap: 8px; flex-wrap: wrap; box-sizing: border-box;
  }
  html[data-kx-mobile] [data-approval-key] [class$="_actionRow"] { padding: 10px 12px }
  html[data-kx-mobile] [data-approval-key] button { min-height: 40px; touch-action: manipulation }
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
  html[data-kx-mobile] [data-input-scroll] { max-height: min(220px, calc(var(--km-height, 100vh) * .28)); overscroll-behavior: contain }
  html[data-kx-mobile] [data-composer-input],
  html[data-kx-mobile] [data-composer-placeholder] { font-size: 16px; line-height: 1.55; overflow-wrap: anywhere }
  html[data-kx-mobile] [data-composer-card] > [class$="_row"] {
    gap: 6px; min-height: 44px; flex-wrap: wrap; height: auto; padding: 0 8px 8px;
  }
  html[data-kx-mobile] [data-composer-card] [class$="_tools"] { flex: none }
  html[data-kx-mobile] [data-composer-card] [class$="_trailing"] {
    flex: 1 1 104px; justify-content: flex-end; margin-left: auto; min-width: 0; gap: 6px;
  }
  html[data-kx-mobile] [data-composer-card] [class$="_standardControls"],
  html[data-kx-mobile] [data-composer-card] [class$="_standardControls"] > *,
  html[data-kx-mobile] [data-composer-card] [class$="_standardControls"] button {
    min-width: 0; max-width: 100%; flex-shrink: 1;
  }
  html[data-kx-mobile] [data-composer-card] [class$="_standardControls"] [class$="_triggerLabel"] {
    display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  html[data-kx-mobile] [data-composer-card] button { touch-action: manipulation; min-height: 38px }
  html[data-kx-mobile] [data-composer-card] button[class$="_add"] { min-width: 38px }
  /* Leave room for removal even without hover. Keep the native file picker,
     upload state, rail controls and thumbnail preview. */
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] [role="group"][class$="_rail"] {
    overscroll-behavior-x: contain; scroll-snap-type: x proximity;
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] [class$="_item"] {
    scroll-snap-align: start;
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] [class$="_card"] {
    width: min(240px, calc(100vw - 104px)); gap: 8px; padding: 0 48px 0 10px;
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] [class$="_card"] [class$="_name"] {
    padding-right: 0;
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] button[class*="_remove"] {
    opacity: 1; width: 32px; height: 32px; min-height: 32px; top: 2px; right: 2px;
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] [class$="_card"] button[class*="_remove"] {
    top: 50%; transform: translateY(-50%); right: 5px;
    width: 38px; height: 38px; background: var(--km-soft); color: var(--km-ink);
  }
  html[data-kx-mobile] [data-slot="conversation.input.attachments"] button[class*="_arrow"] {
    width: 36px; height: 36px; min-height: 36px;
  }
  html[data-kx-mobile] [data-composer-dock] { flex-wrap: wrap; gap: 3px 8px }
  html[data-kx-mobile] [data-composer-stat] { min-width: 0; font-size: 12px }
  html[data-kx-mobile] [data-composer-stat] button { min-height: 28px }
  html[data-kx-mobile] [data-model-menu] {
    max-width: calc(100vw - 16px); max-height: calc(var(--km-height, 100vh) - 24px); overflow-y: auto;
  }
  html[data-kx-mobile] [data-composer-card] button[class*="_primary"] { flex: none; min-width: 40px; min-height: 40px }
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
@media (max-width: 540px) {
  /* The preset in the header is a read-only label. Keep job and agent buttons. */
  html[data-kx-mobile] [data-slot="conversation.header"] header[data-window-drag] [class$="_headerActions"] > span[class$="_label"][title] { display: none }
  html[data-kx-mobile] [data-composer-card] [class$="_modes"] [class$="_triggerLabel"] { display: none }
}
html[data-kx-mobile][data-kx-short] [data-input-scroll] {
  max-height: clamp(40px, calc(var(--km-height, 100vh) * .2), 90px);
}
html[data-kx-mobile][data-kx-short] [data-composer-seat] [class*="_composerHero"] {
  padding-block: 6px;
}
html[data-kx-mobile][data-kx-short] [data-composer-seat] [class$="_heroWorkspaceRow"] { margin-block: 0 }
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
            if (root.dataset.kxMobile) root.style.setProperty('--km-size', prefs.size + 'px')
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
            delete root.dataset.kxShort
            origin = null
            root.style.removeProperty('--km-height')
            root.style.removeProperty('--km-size')
            return
          }
          root.dataset.kxMobile = 'active'
          root.style.setProperty('--km-size', prefs.size + 'px')
          // Avoid double subtraction when Android adjustResize has already resized the window.
          const edit = document.activeElement?.matches('input, textarea, [contenteditable="true"]')
          const shrunk = edit && viewport && viewport.scale === 1 && viewport.height > 0 && innerHeight - viewport.height > 80
          if ((shrunk ? viewport.height : innerHeight) <= 480) root.dataset.kxShort = ''
          else delete root.dataset.kxShort
          if (shrunk) {
            root.style.setProperty('--km-height', Math.round(viewport.height) + 'px')
          } else root.style.removeProperty('--km-height')
        }
        function schedule() { if (!pending) pending = requestAnimationFrame(update) }
        function start(event) {
          origin = null
          if (!screen.matches || !prefs.swipe || event.touches.length !== 1) return
          const el = event.target
          const frame = el.closest?.('[data-sidebar-drawer="true"][data-sidebar-collapsed="true"]')
          if (!frame || document.querySelector('[aria-modal="true"]') || el.closest('input,button,a,textarea,[contenteditable],pre,table,[data-code-wrap],[data-approval-key],[role="slider"],[data-dockkit-pane]')) return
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
          delete root.dataset.kxShort
          root.style.removeProperty('--km-height')
          root.style.removeProperty('--km-size')
        }
      }, 'Kxxy mobile layout')
    }
    return { apply }
  }
})
