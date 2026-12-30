// Run after "node bundle.mjs --pages". Only an ephemeral loopback server
// exposes the test catalogue and game. Nothing here is copied into docs/.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL || 'chrome'
const site=readFileSync(new URL('./docs/index.html',import.meta.url),'utf8')
  .replace(/name="island-catalog" content="https:[^"]+"/,'name="island-catalog" content="games/catalog.json"')
const base='/baobei-huanle-dao/'
const catalogPath=base+'games/catalog.json'
const storage='happy-island.extras.v1'
const apple={id:'count-apples',name:'数苹果',area:'castle',version:'1.0.0',rule:'点一个苹果。',enabled:true}
const record=(...games)=>({schema:1,games})
const entry=v=>base+'games/count-apples/'+v+'/index.html'
const oldIds=Array.from({length:18},(_,i)=>String(i))
const areaNames={forest:'森林乐园',castle:'智慧城堡',park:'欢乐游乐场',studio:'创意小屋',family:'亲子广场'}

// The test page can use only the public bridge. It never reads parent state.
function packageHtml(version){
  return `<!doctype html><html lang="zh-CN"><meta charset="UTF-8">
    <style>body{display:grid;place-items:center}button{padding:20px}</style>
    <button id="fruit">苹果</button><output id="level"></output>
    <output id="sound"></output><output id="hint"></output><output id="version">${version}</output>
    <script>
      window.islandGame.start(api=>{
        const byId=id=>document.getElementById(id)
        byId('level').textContent=api.level
        api.progress(0,1)
        api.say('找找苹果')
        api.onSound(on=>byId('sound').textContent=String(on))
        api.hint(()=>{byId('hint').textContent='苹果'})
        byId('fruit').onclick=()=>{
          api.progress(1,1)
          api.win('找到苹果了！')
        }
      })
    </script></html>`
}

const requests=[],errors=[],media=new Map()
let catalog=record(apple),failGame=false
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname
  requests.push(path)
  const send=(status,type,data='')=>{
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(data)
  }
  if(path===base)return send(200,'text/html',site)
  if(media.has(path)){
    const [type,bytes]=media.get(path)
    return send(200,type,bytes)
  }
  if(path===catalogPath){
    if(catalog===null)return send(503,'text/plain')
    return send(200,'application/json',typeof catalog==='string'?catalog:JSON.stringify(catalog))
  }
  for(const v of ['1.0.0','2.0.0']){
    if(path===entry(v))return failGame?send(503,'text/plain'):send(200,'text/html',packageHtml(v))
  }
  send(404,'text/plain')
})
const browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  const context=await browser.newContext({viewport:{width:1024,height:768},
    hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route(/^https?:/,route=>{
    if(new URL(route.request().url()).origin===origin)return route.continue()
    errors.push('Unexpected external request')
    return route.abort()
  })
  const page=await context.newPage()
  page.setDefaultTimeout(6500)
  page.on('pageerror',e=>errors.push(e.message))
  const el=s=>page.locator(s)
  const tap=s=>el(s).tap()
  const card=id=>'[data-card="'+id+'"]'
  const openArea=area=>tap('.land[aria-label="'+areaNames[area]+'"]')
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const readExtras=()=>read(storage)
  const list=s=>el(s+' [data-card]').evaluateAll(nodes=>nodes.map(n=>n.dataset.card))
  const frame=page.frameLocator('#board iframe')
  async function load(data){
    catalog=data
    requests.length=0
    await Promise.all([
      page.waitForResponse(r=>r.url().split('?')[0]===origin+catalogPath,{timeout:15000}),
      page.goto(origin+base,{timeout:15000})
    ])
    // The loader cancels a rejected response as soon as the headers arrive.
    // Wait for accepted cards instead of waiting for a cancelled response body.
    if(data?.schema===1 && data.games.some(g=>g.enabled)){
      await el('#quick '+card(data.games[0].id)).waitFor({state:'attached'})
    }
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await el('#openPinyin').waitFor()
    assert.equal(requests.filter(s=>s===catalogPath).length,1)
    assert(!requests.some(s=>s.endsWith('/index.html')),'A package loaded before play')
    assert.equal(await page.evaluate(()=>Object.keys(window.islandGames).filter(k=>/^\d+$/.test(k)).length),18)
  }
  async function appleCard(){
    await openArea('castle')
    await tap('#sheet '+card(apple.id))
    assert.equal(await el('#heading').textContent(),apple.name)
    assert.equal(await el('#sheet [data-level]').count(),3)
    assert(!requests.some(s=>s.endsWith('/index.html')),'Opening a card launched the game')
  }
  async function checkRound(version,level){
    await frame.locator('#level').filter({hasText:String(level)}).waitFor()
    assert.equal(await frame.locator('#version').textContent(),version)
    assert.equal(await frame.locator('#level').textContent(),String(level))
    const sandbox=(await el('#board iframe').getAttribute('sandbox')||'').split(/\s+/)
    assert(sandbox.includes('allow-scripts')&&!sandbox.includes('allow-same-origin'))
    assert(requests.includes(entry(version)))
  }
  async function playBuiltIn(){
    await openArea('forest')
    await tap('#sheet '+card(0))
    await tap('#startGame')
    await el('#play[data-game="0"] #board > *').first().waitFor()
    await tap('#leaveGame')
    await tap('#close')
  }

  await load(record(apple))
  await tap('#sound')
  await appleCard()
  assert.equal(await el('#repeat').count(),0)
  assert.deepEqual((await readExtras()).cards,[apple.id])
  await tap('#sheet [data-level="0"]')
  await tap('#startGame')
  await checkRound('1.0.0',0)
  const sound=on=>frame.locator('#sound').filter({hasText:String(on)}).waitFor()
  await sound(false)
  await tap('#gameSound')
  await sound(true)
  await tap('#gameSound')
  await sound(false)
  await tap('#tipBtn')
  await frame.locator('#hint').filter({hasText:'苹果'}).waitFor()
  await page.setViewportSize({width:768,height:1024})
  assert.equal(await frame.locator('#hint').textContent(),'苹果')
  await frame.locator('#fruit').tap()
  await el('#victory').waitFor()
  const won=await readExtras()
  assert.deepEqual(won.badges,[apple.id+':0'])
  assert.deepEqual((await read('happy-island.lobby.v1')).cards,[])
  await tap('#nextBtn')
  await checkRound('1.0.0',1)
  await tap('#leaveGame')
  await tap('#close')
  assert.equal(await el('#board iframe').count(),0)
  assert.deepEqual(await readExtras(),won)
  console.log(channel,'lazy load, sandbox, touch, sound, hint, rotation, win and cleanup OK')

  await load(record({...apple,version:'2.0.0'}))
  await el('#quick '+card(apple.id)).waitFor()
  await tap('#stars')
  assert.deepEqual(await el('.book-stats b').allTextContents(),['1 / 19','1 / 57'])
  const oldCard='#sheet '+card(apple.id)
  assert.equal(await el(oldCard+' .lit').count(),1)
  await tap(oldCard)
  assert.equal(await el('#sheet [data-level="0"] .star').count(),1)
  await tap('#startGame')
  await checkRound('2.0.0',0)
  assert(!requests.includes(entry('1.0.0')))
  await tap('#leaveGame')
  await tap('#close')
  await page.setViewportSize({width:1024,height:768})
  await load(record({...apple,enabled:false}))
  await tap('#stars')
  assert.deepEqual(await el('.book-stats b').allTextContents(),['0 / 18','0 / 54'])
  await tap('#close')
  await openArea('castle')
  assert.deepEqual(await list('#sheet'),['2','3','4'])
  await tap('#close')
  await playBuiltIn()
  assert.deepEqual(await readExtras(),won)
  console.log(channel,'version switch, earned stars, delisting and old game OK')

  const areas=[...Object.keys(areaNames),'pinyin']
  const groups=areas.map(area=>({...apple,id:'test-'+area,area}))
  await load(record(...groups,{...apple,id:'bad id'},{...apple,id:'0'},
    {...apple,id:'dup'},{...apple,id:'dup'},{...apple,id:'bad-version',version:'latest'},
    {...apple,id:'bad-cover',cover:'unknown.txt'},{...apple,id:'bad-voice',voice:'wrong.jpg'},
    {...apple,id:'other-folder',cover:'../other/icon.png'},{...apple,id:'root-path',voice:'/intro.mp3'},
    {...apple,id:'bad-win',winVoice:'../../win.mp3'},
    {...apple,id:'test-disabled',enabled:false},{...apple,id:'wrong-place',area:'missing'}))
  const ids=await list('#quick')
  assert.deepEqual(ids.sort(),[...oldIds,...groups.map(item=>item.id)].sort())
  for(const area of Object.keys(areaNames)){
    await openArea(area)
    assert.deepEqual((await list('#sheet')).filter(id=>!oldIds.includes(id)),['test-'+area])
    await tap('#close')
  }
  await tap('#openPinyin')
  assert.equal(await el('#pyDoors [data-card]').count(),6)
  await tap('#morePinyin')
  await tap('#sheet '+card('test-pinyin'))
  assert.equal(await el('#heading').textContent(),apple.name)
  await tap('#close')
  await tap('#pyBack')
  console.log(channel,'six destinations and invalid entries OK')

  failGame=true
  await load(record(apple))
  await appleCard()
  await tap('#startGame')
  await el('button[data-extra-retry]').waitFor()
  failGame=false
  await tap('button[data-extra-retry]')
  await checkRound('1.0.0',0)
  await tap('#leaveGame')
  await tap('#close')
  const restored=await readExtras()
  assert.deepEqual(restored.cards.sort(),[...won.cards,'test-pinyin'].sort())
  assert.deepEqual(restored.badges,won.badges)
  console.log(channel,'package retry and rollback OK')
  for(const broken of [null,'{broken',{schema:99,games:[apple]},record()]){
    await load(broken)
    assert.deepEqual((await list('#quick')).sort(),[...oldIds].sort())
    await playBuiltIn()
    assert.deepEqual((await readExtras()).badges,won.badges)
  }
  console.log(channel,'invalid or unavailable catalogue and fallback OK')

  // Serve a two-pixel PNG and existing local recordings from the fake package.
  const [icon,intro,cheers]=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=2;canvas.height=1
    canvas.getContext('2d').fillRect(0,0,2,1)
    return [canvas.toDataURL().split(',')[1],islandClips.card0,islandClips.bravo]
  })
  const folder=base+'games/count-apples/1.0.0/'
  media.set(folder+'icon.png',['image/png',Buffer.from(icon,'base64')])
  media.set(folder+'intro.mp3',['audio/mpeg',Buffer.from(intro,'base64')])
  media.set(folder+'win.mp3',['audio/mpeg',Buffer.from(cheers,'base64')])
  await load(record({...apple,cover:'icon.png',voice:'intro.mp3',winVoice:'win.mp3'}))
  if(await el('#sound').getAttribute('aria-pressed')==='false')await tap('#sound')
  await openArea('castle')
  const image=el('#sheet '+card(apple.id)+' .extra-cover img')
  await image.waitFor()
  assert.equal(await image.evaluate(img=>img.naturalWidth),2)
  assert(requests.includes(folder+'icon.png'))
  const waitForClip=name=>page.waitForResponse(r=>r.url()===origin+folder+name)
  const playing=async()=>{
    if(channel!=='webkit')await el('#islandVoice[data-playing="extended"]').waitFor({state:'attached'})
  }
  await Promise.all([waitForClip('intro.mp3'),tap('#sheet '+card(apple.id))])
  await playing()
  await Promise.all([waitForClip('intro.mp3'),tap('#repeat')])
  await playing()
  assert(!requests.includes(folder+'win.mp3'))
  await tap('#startGame')
  await checkRound('1.0.0',0)
  await Promise.all([waitForClip('win.mp3'),frame.locator('#fruit').tap()])
  await playing()
  await el('#victory').waitFor()
  await tap('#homeBtn')
  assert.deepEqual((await readExtras()).badges,won.badges)
  assert.deepEqual(errors,[])
  console.log(channel,'cover, intro, replay and victory clip requests OK')
}finally{
  await browser.close()
  server.close()
}
