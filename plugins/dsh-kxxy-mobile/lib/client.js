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
  html[data-kx-mobile] [data-conversation-content] {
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
    max-width: calc(100vw - 16px); max-height: min(360px, calc(var(--km-height, 100vh) - 24px));
  }
  html[data-kx-mobile] [data-model-menu] [class~="scrollable"] {
    min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  }
  html[data-kx-mobile] [data-model-menu] button[class*="_modelOption"] {
    min-height: 42px; touch-action: manipulation;
  }
  html[data-kx-mobile] [data-model-menu] input { font-size: 16px }
  html[data-kx-mobile] [data-km-popup] {
    position: fixed !important;
    position-area: none !important; position-anchor: auto !important; position-try-fallbacks: none !important;
    margin: 0 !important; inset: var(--km-y, 0px) auto auto var(--km-x, 0px) !important;
    box-sizing: border-box;
    min-width: min(var(--km-min, 144px), var(--km-w)) !important;
    max-width: min(360px, var(--km-w)) !important;
    max-height: var(--km-h) !important; min-height: 0;
  }
  html[data-kx-mobile] [data-km-popup] > [class$="_viewport"] {
    min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  }
  html[data-kx-mobile] [data-composer-card] button[class*="_primary"] { flex: none; min-width: 40px; min-height: 40px }
  html[data-kx-mobile] [data-plugin-header-part="title"],
  html[data-kx-mobile] [data-plugin-row] { min-width: 0; overflow-wrap: anywhere }
  html[data-kx-mobile] [data-plugin-toolbar] button { min-height: 36px; min-width: 36px }
  /* The workspace already spans both page gutters. cqw is unavailable in WebView 104. */
  html[data-kx-mobile] [data-plugin-panel] > [data-plugin-body] {
    min-width: 0; max-width: none; width: calc(100% + 2 * var(--plugin-page-inset));
  }
  html[data-kx-mobile] [data-plugin-body] > [data-plugin-bar][class*="_pageBarWorkspace"],
  html[data-kx-mobile] [data-plugin-body] > [class*="_myWorkspace"] {
    box-sizing: border-box; width: 100%; max-width: 100%; margin-inline: 0;
  }
  html[data-kx-mobile] [role="dialog"]:not([data-shortcut-modal]) {
    max-width: calc(100vw - 2 * var(--km-pad));
    max-height: calc(var(--km-height,100vh) - 2 * var(--km-pad));
    box-sizing: border-box;
  }
  html[data-kx-mobile] [data-shortcut-modal="settings"] {
    position: fixed; inset: 0; margin: auto;
    width: min(824px, 100%); height: min(800px, var(--km-height, 100vh));
    max-width: 100%; max-height: var(--km-height, 100vh);
    box-sizing: border-box;
  }
  html[data-kx-mobile] [data-shortcut-modal="settings"] button[class$="_close"] {
    min-width: 38px; min-height: 38px; touch-action: manipulation;
  }
  html[data-kx-mobile] [role="dialog"] :is(input:not([type=checkbox]):not([type=radio]),textarea),
  html[data-kx-mobile] [data-plugin-panel] input { font-size: 16px }
  html[data-kx-mobile] [role="menu"] { max-width: calc(100vw - 18px); overflow-wrap: anywhere }
  html[data-kx-mobile] [role="menuitem"] { min-height: 41px; touch-action: manipulation }
}
@media (max-width: 599px) {
  html[data-kx-mobile] [data-plugin-toolbar] [class*="_toolbarLabel"] { display: none }
  html[data-kx-mobile] [data-plugin-toolbar] :is([class$="_addPrimary"],[class$="_addButton"]) {
    width: 36px; padding-inline: 0;
  }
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

    // DSH portals keep their own controls, focus, scrolling and dismissal.
    // React writes the matching anchor names to element.style even when
    // the browser cannot lay out CSS anchors (Android WebView 104).
    function followMenus(screen, viewport) {
      const selector = '[data-model-menu], [data-menu-material][data-anchor-side]:not([data-context-menu])'
      const active = new Map()
      let frame = 0
      const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi))
      function triggerFor(menu) {
        const model = menu.hasAttribute('data-model-menu')
        const name = menu.style.positionAnchor
        // Permission and account buttons do not always have aria-expanded.
        const triggers = model ? 'button[aria-expanded="true"][aria-controls]' : 'button'
        for (const button of document.querySelectorAll(triggers)) {
          if (model) {
            if (menu.id && button.getAttribute('aria-controls') === menu.id) return button
          } else if (name && (button.parentElement?.style.anchorName === name || button.style.anchorName === name)) {
            return button
          }
        }
        return null
      }
      function clear(menu) {
        delete menu.dataset.kmPopup
        for (const key of ['x','y','h','w','min']) menu.style.removeProperty('--km-' + key)
        active.delete(menu)
      }
      function position(menu, button) {
        const r = button.getBoundingClientRect()
        const model = menu.hasAttribute('data-model-menu')
        const gap = model ? 8 : 4
        const x = viewport?.offsetLeft || 0, y = viewport?.offsetTop || 0
        const w = viewport?.width || innerWidth, h = viewport?.height || innerHeight
        const left = x + 10, right = x + w - 10
        const top = y + 10, bottom = y + h - 10
        const above = r.top - gap - top, below = bottom - r.bottom - gap
        const px = (key, n) => {
          const value = Math.round(n) + 'px'
          if (menu.style.getPropertyValue(key) !== value) menu.style.setProperty(key, value)
        }
        if (!menu.hasAttribute('data-km-popup')) menu.dataset.kmPopup = ''
        px('--km-w', right - left)
        px('--km-min', model ? 240 : menu.hasAttribute('data-match-anchor-width') ? r.width : 144)
        // Prefer the requested side. If neither fits, keep a usable scroll
        // region even when the keyboard covers most of the window.
        const room = Math.max(above, below)
        const limit = Math.min(model ? 360 : h, bottom - top, Math.max(152, room))
        px('--km-h', Math.max(1, Math.floor(limit)))
        const width = menu.offsetWidth, height = menu.offsetHeight
        const up = model || menu.dataset.anchorSide === 'top'
        const useTop = up ? above >= height || above >= below : below < height && above > below
        const alignEnd = model || menu.dataset.anchorAlign === 'end'
        px('--km-x', clamp(alignEnd ? r.right - width : r.left, left, right - width))
        px('--km-y', clamp(useTop ? r.top - gap - height : r.bottom + gap, top, bottom - height))
      }
      // Only track geometry while a portal is open. The trigger can move
      // without resizing during drawer transitions and composer reflow.
      function update() {
        frame = 0
        for (const [menu, button] of active) {
          if (!screen.matches || !menu.isConnected || !button.isConnected) clear(menu)
          else position(menu, button)
        }
        if (active.size) frame = requestAnimationFrame(update)
      }
      function attach(menu) {
        if (active.has(menu)) return
        const button = triggerFor(menu)
        if (!button) return
        active.set(menu, button)
        if (!frame) frame = requestAnimationFrame(update)
      }
      function scan() {
        if (screen.matches) document.querySelectorAll(selector).forEach(attach)
        else {
          for (const menu of active.keys()) clear(menu)
          if (frame) cancelAnimationFrame(frame)
          frame = 0
        }
      }
      // DSH mounts Menu directly under body and ModelSelect inside a new
      // DocumentPortal. Never traverse message or code nodes during streaming.
      const observer = new MutationObserver(records => {
        if (!screen.matches) return
        for (const record of records) {
          for (const el of record.addedNodes) {
            if (el.nodeType !== 1) continue
            if (el.matches(selector)) attach(el)
            else if (el.hasAttribute('data-document-portal')) el.querySelectorAll(selector).forEach(attach)
          }
        }
      })
      observer.observe(document.body, { childList: true })
      screen.addListener(scan)
      scan()
      return () => {
        observer.disconnect()
        screen.removeListener(scan)
        if (frame) cancelAnimationFrame(frame)
        for (const menu of active.keys()) clear(menu)
      }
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
        const stopMenus = followMenus(screen, viewport)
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
          stopMenus()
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
