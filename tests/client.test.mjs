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
  let slot,client
  const slots={inject:(n,cb)=>cb(),register:({name},render)=>{assert.equal(name,'plugins.bundle.settings');slot=render}}
  const ctx={inject:(keys,cb)=>{if(keys.includes('slots'))cb({slots})},effect:cb=>cleanup.push(cb())}
  window.__ModuleLoader__={load:spec=>{
    assert.equal(spec.id,name)
    client=spec.factory(()=>({createElement:(tag,props,...children)=>({tag,props,children})}))
  }}
  vm.runInNewContext(source(name,'lib/client.js'),{window,document,localStorage,Event,clearTimeout,innerHeight:780,
    requestAnimationFrame:fn=>{fn();return 0},cancelAnimationFrame(){}})
  client.apply(ctx)
  return {root,document,values,prefs,media,slot,dispose:()=>cleanup.reverse().forEach(f=>f?.())}
}
test('两个入口、安装声明、离线小窗摘要一致',()=>{
  for(const plugin of [mobile,overlay]){
    const pkg=JSON.parse(source(plugin,'package.json'))
    assert.equal(pkg.name,plugin)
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
test('小窗设置只注册在本机 Android 的插件详情',()=>{
  const ua='Mozilla/5.0 (Linux; Android 14; Device; wv) Version/4.0'
  assert.equal(fixture(overlay,'https://example.org',ua).slot,undefined)
  assert.equal(fixture(overlay,'http://127.0.0.1:3080','Chrome').slot,undefined)
  const f=fixture(overlay,'http://127.0.0.1:3080',ua)
  assert.equal(f.slot({subject:{kind:'bundle',pkg:{name:mobile}}}),null)
  assert.equal(f.slot({subject:{kind:'bundle',pkg:{name:overlay}}}).tag,'button')
  f.dispose()
})
