// Offline save boundaries. Each scenario owns a disposable, non-persistent browser context.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
const { CHANNEL='chrome', SOURCE }=process.env
const url=new URL(SOURCE==='1'?'./index.html':'./宝贝欢乐岛.html',import.meta.url)
const key='happy-island.lobby.v1'
const ids=Array.from({length:18},(_,i)=>i)
const all=ids.flatMap(i=>[0,1,2].map(level=>i+'-'+level))
const browser=await (CHANNEL==='webkit'?webkit.launch():chromium.launch({channel:CHANNEL}))

async function check(name,test){
  const context=await browser.newContext({offline:true,isMobile:true,hasTouch:true,
    viewport:{width:1024,height:768},reducedMotion:'no-preference'})
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')})
  p.setDefaultTimeout(6000)
  const el=s=>p.locator(s)
  const tap=s=>el(s).tap()
  async function read(){
    return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  }
  async function seed(data){
    await p.evaluate(([k,value])=>localStorage.setItem(k,value),[key,
      typeof data==='string'?data:JSON.stringify(data)])
    await p.reload()
  }
  async function album(found,won){
    assert.equal(await el('#count').textContent(),String(found))
    await tap('#stars')
    assert.deepEqual(await el('.book-stats b').allTextContents(),[found+' / 18',won+' / 54'])
    assert.equal(await el('#sheet .card').count(),18)
    assert.equal(await el('#sheet .card.found').count(),found)
    assert.equal(await el('#sheet .level-stars .bead').count(),54)
    assert.equal(await el('#sheet .level-stars .lit').count(),won)
  }
  // Finish the real simple drawing round from the album. No synthetic victory event.
  async function paint(){
    await tap('#sheet [data-card="8"]')
    await tap('#sheet [data-level="0"]')
    await tap('#startGame')
    await tap('.paint-paper')
    await tap('.paint-finish')
    await el('#victory').waitFor()
    await tap('#homeBtn')
  }
  try{
    await p.goto(url.href)
    assert.equal(await read(),null)
    await test({p,el,tap,seed,read,album,paint})
    assert.deepEqual(errors,[])
    console.log(CHANNEL,name,'OK')
  }finally{await context.close()}
}

try{
  await check('legacy save and settings',async({p,el,tap,seed,read,album})=>{
    // Same storage space as the original 12-game lobby, no new settings or badges.
    await seed({cards:ids.slice(0,12)})
    await album(12,0)
    await tap('#sheet [data-card="17"]')
    await tap('#close')
    await tap('#settings')
    for(const setting of ['voice','motion','sound'])await tap('[data-pref="'+setting+'"]')
    await p.reload()
    await album(13,0)
    await tap('#close')
    await tap('#settings')
    for(const setting of ['sound','voice','motion']){
      assert.equal(await el('[data-pref="'+setting+'"]').getAttribute('aria-checked'),'false')
    }
    assert(await el('[data-pref="voice"]').isDisabled())
    assert(await el('#life').isHidden())
    for(const setting of ['sound','voice','motion'])await tap('[data-pref="'+setting+'"]')
    await p.reload()
    const saved=await read()
    assert.deepEqual([saved.sound,saved.voice,saved.motion],[true,true,true])
    assert.deepEqual(new Set(saved.cards),new Set([...ids.slice(0,12),17]))
    await el('#life').waitFor()
    assert.equal(await el('#sound').getAttribute('aria-pressed'),'true')
  })

  await check('malformed, duplicate and stale values',async({p,el,tap,seed,read,album})=>{
    await seed('{bad json')
    await album(0,0)
    await tap('#close')
    await tap('#sound')
    assert.deepEqual((await read()).cards,[])
    await seed({sound:false,cards:[0,0,-1,1.5,18,99,'3',{},null,[1]],
      badges:['0-1','0-1','17-2','18-0','01-2','2-3','-1-0','17-02','0-0x',null,{},['1-0']]})
    await album(2,2)
    assert.equal(await el('#sheet [data-card="17"] .lit').count(),1)
    await tap('#close')
    // A change in another window must be merged on the next save.
    await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({cards:[5],badges:['10-0']})),key)
    await tap('#sound')
    const saved=await read()
    assert.deepEqual(saved.cards.slice().sort((a,b)=>a-b),[0,5,10,17])
    assert.deepEqual(saved.badges.slice().sort(),['0-1','10-0','17-2'])
    await p.reload()
    await album(4,3)
  })

  await check('last star, replay and full album',async({p,el,tap,seed,read,album,paint})=>{
    await seed({sound:false,motion:false,cards:ids,badges:all.filter(s=>s!=='8-0')})
    await album(18,53)
    await paint()
    await p.reload()
    await album(18,54)
    assert.deepEqual(await el('#sheet .card').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('.lit').length)),ids.map(()=>3))
    await tap('#sheet [data-card="17"]')
    assert.equal(await el('#sheet [data-level]:has(.star)').count(),3)
    await tap('#sheet [data-level="2"]')
    await tap('#startGame')
    await el('#play[data-game="17"][data-level="2"] .trace-game').waitFor()
    await tap('#leaveGame')
    await tap('#close')
    await tap('#openPinyin')
    assert.equal(await el('#pyCount').textContent(),'18')
    assert.equal(await el('.py-door .ready-game .star').count(),6)
    await tap('#pyBack')
    await album(18,54)
    await paint()
    await p.reload()
    await album(18,54)
    const saved=await read()
    assert.deepEqual(saved.badges.slice().sort(),all.slice().sort())
    assert.deepEqual(saved.cards.slice().sort((a,b)=>a-b),ids)
  })

  for(const mode of ['denied','quota']){
    await check('storage '+mode,async({p,el,tap,album,paint})=>{
      await p.addInitScript(type=>{
        if(type==='denied'){
          Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}})
        }else{
          Storage.prototype.setItem=()=>{throw new DOMException('No free space','QuotaExceededError')}
        }
      },mode)
      await p.reload()
      await tap('#sound')
      await tap('#settings')
      assert.match(await el('.local').textContent(),/本次打开/)
      await tap('#close')
      await album(0,0)
      await paint()
      await album(1,1)
      await tap('#close')
      await p.reload()
      await album(0,0)
    })
  }
}finally{await browser.close()}
