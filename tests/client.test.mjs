import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import vm from 'node:vm'

const source=(name,path)=>readFileSync(new URL('../plugins/'+name+'/'+path,import.meta.url),'utf8')
const mobile='dsh-kxxy-mobile', overlay='dsh-task-overlay'
function fixture(name, origin, agent) {
  const window=new EventTarget(), document=new EventTarget(), media=new EventTarget()
  const values=new Map(), prefs=new Map(), cleanup=[]
  const root={style:{setProperty:(k,v)=>values.set(k,v),removeProperty:k=>values.delete(k)},dataset:{}}
  document.documentElement=root
  document.head={appendChild:el=>{document.sheet=el}}
  document.createElement=()=>({dataset:{},remove:()=>{delete document.sheet}})
  const localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}
  media.matches=true
  media.addListener=fn=>media.addEventListener('change',fn)
  media.removeListener=fn=>media.removeEventListener('change',fn)
  window.visualViewport=Object.assign(new EventTarget(),{height:389,scale:1})
  Object.assign(window,{top:window,matchMedia:()=>media,location:{origin,pathname:'/'},navigator:{userAgent:agent}})
  let slot,client,swipes=0
  const slots={inject:(n,cb)=>cb(),register:({name},render)=>{assert.equal(name,'plugins.bundle.settings');slot=render}}
  const ctx={inject:(keys,cb)=>{if(keys.includes('slots'))cb({slots})},effect:cb=>cleanup.push(cb()),
    get:key=>key==='layout'?{toggleSidebar:()=>swipes++}:undefined}
  window.__ModuleLoader__={load:spec=>{
    assert.equal(spec.id,name)
    client=spec.factory(()=>({createElement:(tag,props,...children)=>({tag,props,children})}))
  }}
  vm.runInNewContext(source(name,'lib/client.js'),{window,document,localStorage,Event,clearTimeout,innerHeight:780,
    requestAnimationFrame:fn=>{fn();return 0},cancelAnimationFrame(){},getComputedStyle:el=>el.style})
  client.apply(ctx)
  return {root,document,values,prefs,media,slot,viewport:window.visualViewport,
    get swipes(){return swipes},dispose:()=>cleanup.reverse().forEach(f=>f?.())}
}
test('两个入口、安装声明、离线小窗摘要一致',()=>{
  for(const plugin of [mobile,overlay]){
    const pkg=JSON.parse(source(plugin,'package.json'))
    assert.equal(pkg.name,plugin)
    assert.equal(pkg.icon,'./icon.svg')
    assert.equal(pkg.exports['./icon'],pkg.icon)
    assert.ok(pkg.files.includes('icon.svg'))
    const icon=source(plugin,pkg.icon)
    assert.match(icon,/<svg [^>]*viewBox="0 0 36 36"/)
    assert.doesNotMatch(icon,/<script|<foreignObject|href=|onload=/i)
    assert.ok(source(plugin,'cordis.patch.yml').includes('name: '+plugin))
    for(const file of Object.values(pkg.exports))assert.ok(source(plugin,file).length)
    if(plugin===overlay)assert.equal(createHash('sha256').update(source(plugin,'mini/index.html')).digest('hex'),pkg.dsh.overlayChat.sha256)
  }
})
test('软键盘、桌面断点、卸载与首选项',()=>{
  const f=fixture(mobile)
  assert.equal(f.root.dataset.kxMobile,'active')
  assert.equal(f.values.get('--km-size'),'16px')
  f.document.activeElement={matches:()=>true}
  f.document.dispatchEvent(new Event('focusin'))
  assert.equal(f.values.get('--km-height'),'389px')
  const view=f.slot({subject:{kind:'bundle',pkg:{name:mobile}}})
  view.children[0].children[1].props.onChange({target:{value:'18'}})
  assert.equal(f.values.get('--km-size'),'18px')
  assert.equal(f.slot({subject:{kind:'bundle',pkg:{name:overlay}}}),null)
  f.media.matches=false;f.media.dispatchEvent(new Event('change'))
  assert.equal(f.root.dataset.kxMobile,undefined)
  assert.equal(f.values.size,0)
  f.dispose();assert.equal(f.document.sheet,undefined)
  f.media.matches=true;f.media.dispatchEvent(new Event('change'))
  assert.equal(f.root.dataset.kxMobile,undefined)
})
test('仅编辑时跟随键盘高度，缩放、窗口已调整和失焦时复原',()=>{
  const f=fixture(mobile)
  function resize(height,scale=1){
    Object.assign(f.viewport,{height,scale})
    f.viewport.dispatchEvent(new Event('resize'))
    return f.values.get('--km-height')
  }
  assert.equal(resize(360),undefined)
  f.document.activeElement={matches:()=>true}
  assert.equal(resize(338.4),'338px')
  assert.equal(f.root.dataset.kxShort,'')
  assert.equal(resize(340,2),undefined)
  assert.equal(f.root.dataset.kxShort,undefined)
  assert.equal(resize(780),undefined)
  assert.equal(resize(0),undefined)
  assert.equal(resize(380),'380px')
  f.document.activeElement=null
  f.document.dispatchEvent(new Event('focusout'))
  assert.equal(f.values.has('--km-height'),false)
  f.dispose()
  assert.equal(resize(330),undefined)
  assert.equal(f.root.dataset.kxMobile,undefined)
})
test('侧滑只在启用时打开抽屉，编辑、审批和横滚区域保留原手势',()=>{
  const f=fixture(mobile),doc=f.document
  const frame={isConnected:true,dataset:{sidebarCollapsed:'true'}}
  doc.querySelector=()=>null
  function swipe({area='',scroll=false,x=35,y=0,modal=false}={}){
    const el={parentElement:frame,scrollWidth:scroll?500:280,clientWidth:280,style:{overflowX:'auto'},
      closest:sel=>sel.startsWith('[data-sidebar-drawer')?frame:(area && sel.includes(area)?el:null)}
    doc.querySelector=()=>modal?{}:null
    const start=new Event('touchstart')
    Object.defineProperty(start,'target',{value:el})
    doc.dispatchEvent(Object.assign(start,{touches:[{identifier:1,clientX:x,clientY:100}]}))
    doc.dispatchEvent(Object.assign(new Event('touchend'),{changedTouches:[{identifier:1,clientX:x+90,clientY:100+y}]}))
  }
  swipe()
  assert.equal(f.swipes,0)
  f.slot({subject:{kind:'bundle',pkg:{name:mobile}}}).children[1].children[1].props.onChange({target:{checked:true}})
  for(const area of ['[contenteditable]','[data-approval-key]','[data-code-wrap]','button','table'])swipe({area})
  for(const opts of [{x:8},{x:100},{scroll:true},{y:75},{modal:true}])swipe(opts)
  assert.equal(f.swipes,0)
  swipe()
  assert.equal(f.swipes,1)
  f.dispose()
  swipe()
  assert.equal(f.swipes,1)
})
test('小窗设置只注册在本机 Android 的插件详情',()=>{
  const ua='Mozilla/5.0 (Linux; Android 14; Device; wv) Version/4.0'
  assert.equal(fixture(overlay,'https://example.org',ua).slot,undefined)
  assert.equal(fixture(overlay,'http://127.0.0.1:3080','Chrome').slot,undefined)
  const f=fixture(overlay,'http://127.0.0.1:3080',ua)
  assert.equal(f.slot({subject:{kind:'bundle',pkg:{name:mobile}}}),null)
  assert.equal(f.slot({subject:{kind:'bundle',pkg:{name:overlay}}}).tag,'button')
  f.dispose()
})
