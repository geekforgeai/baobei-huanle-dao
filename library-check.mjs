// Run "node bundle.mjs --pages" first. All HTTP requests are fulfilled locally.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL||'chrome'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const offline=read('宝贝欢乐岛.html')
const site=read('docs/index.html').replace(/name="island-catalog" content="[^"]+"/,
  'name="island-catalog" content="games/catalog.json"')
const origin='http://127.0.0.1'
const storage='happy-island.library.v1'
const apple={id:'count-apples',name:'数苹果',area:'castle',version:'1.0.0',rule:'点一个苹果。'}
const pear={...apple,id:'count-pears',name:'数梨子'}
const game='<body><script>islandGame.start(api=>api.progress(0,1))</script></body>'
const landscape={width:1024,height:768},portrait={width:768,height:1024}
const errors=[]
const broken='<body><script>islandGame.start(async api=>{api.progress(1,1);throw Error("init")})</script></body>'
let catalog=[],failGame=false,requests=0
const browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
try{
  const context=await browser.newContext({viewport:landscape,hasTouch:true,isMobile:true,
    reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route(/^https?:/,route=>{
    const url=new URL(route.request().url())
    if(url.origin===origin){
      if(url.pathname==='/offline')return route.fulfill({contentType:'text/html; charset=utf-8',body:offline})
      if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:site})
      if(url.pathname==='/games/catalog.json'){
        requests++
        return route.fulfill({json:{schema:1,games:catalog}})
      }
      if(url.pathname==='/games/count-apples/1.0.0/index.html')
        return route.fulfill({status:failGame==='http'?503:200,contentType:'text/html',body:failGame==='init'?broken:game})
    }
    errors.push('Unexpected request '+url)
    return route.abort()
  })
  const page=await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  const el=s=>page.locator(s)
  const tap=s=>el(s).tap()
  const card=id=>'[data-card="'+id+'"]'
  const choose=id=>tap('#sheet '+card(id))
  const close=()=>tap('#close')
  const recent=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k))?.recent||[],storage)
  async function list(name,expected){
    await tap('#'+name)
    await el('#popup[data-page="'+name+'"]').waitFor()
    const ids=await el('#sheet [data-card]').evaluateAll(nodes=>nodes.map(n=>n.dataset.card))
    assert.deepEqual(ids,expected.map(String),name)
  }
  async function checkHeart(active){
    assert.equal(await el('#favoriteToggle').getAttribute('aria-pressed'),String(active))
  }
  async function gift(count){
    assert.equal(await el('#newGames').isVisible(),count>0)
    if(count)assert.equal((await el('#newCount').textContent()).trim(),String(count))
  }
  async function online(...games){
    catalog=games
    await page.goto(origin+'/',{timeout:20000})
    await el('#quick '+card(games[0].id)).waitFor({state:'attached'})
  }
  async function play(id){
    await tap('#startGame')
    await el('#play[data-game="'+id+'"] #board > *:visible').first().waitFor()
    await tap('#leaveGame')
    await close()
  }

  await page.goto(origin+'/offline',{timeout:20000})
  await tap('#sound')
  await gift(0)
  await list('favorites',[])
  await close()
  await list('recent',[])
  await close()
  await tap('.land[aria-label="森林乐园"]')
  await choose(0)
  await checkHeart(false)
  await tap('#favoriteToggle')
  await checkHeart(true)
  await close()
  await page.reload({timeout:20000})
  await list('favorites',[0])
  await choose(0)
  await checkHeart(true)
  assert.deepEqual(await recent(),[],'Viewing a card is not playing it')
  await play(0)
  await list('recent',[0])
  await choose(0)
  await tap('#favoriteToggle')
  await checkHeart(false)
  await close()
  await list('favorites',[])
  await close()
  // Include a pinyin game and replay a previous game to move it to the front.
  for(const id of [1,2,3,4,5,12,2]){
    await tap('#stars')
    await choose(id)
    await play(id)
  }
  const history=[2,12,5,4,3,1]
  assert.deepEqual(await recent(),history)
  await page.setViewportSize(portrait)
  await list('recent',history)
  await choose(12)
  await tap('#favoriteToggle')
  await close()
  await list('favorites',[12])
  await close()
  assert.equal(requests,0,'The offline build requested a catalogue')
  console.log(channel,'offline, favorites, six unique recent games, pinyin and rotation OK')

  await page.setViewportSize(landscape)
  await online(apple,pear)
  await gift(2)
  const other=await context.newPage()
  await other.goto(origin+'/')
  await other.locator('#newGames').tap()
  await other.locator('#sheet '+card(apple.id)).waitFor()
  await list('newGames',[apple.id,pear.id])
  await close()
  await gift(2)
  await list('newGames',[apple.id,pear.id])
  await choose(apple.id)
  await tap('#favoriteToggle')
  await checkHeart(true)
  await close()
  await gift(1)
  await other.locator('#sheet '+card(apple.id)).waitFor({state:'detached',timeout:5000})
  assert.equal(await other.locator('#newCount').textContent(),'1')
  await other.close()
  await list('newGames',[pear.id])
  await close()
  await tap('.land[aria-label="智慧城堡"]')
  await choose(pear.id)
  await close()
  await gift(0)
  assert.deepEqual(await recent(),history)

  // Failed downloads must not displace a game. Retrying should save it once.
  await tap('#favorites')
  await choose(apple.id)
  failGame='http'
  await tap('#startGame')
  await el('[data-extra-retry]').waitFor()
  assert.deepEqual(await recent(),history)
  failGame='init'
  await tap('[data-extra-retry]')
  await el('[data-extra-retry]').waitFor()
  assert.deepEqual(await recent(),history,'A failed setup must not displace a game')
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('happy-island.extras.v1')).badges),[])
  failGame=false
  await tap('[data-extra-retry]')
  await el('#board iframe').waitFor()
  await tap('#leaveGame')
  await close()
  const updated=[apple.id,...history.slice(0,5)]
  assert.deepEqual(await recent(),updated)
  await online(pear)
  await gift(0)
  await list('favorites',[12])
  await close()
  await list('recent',updated.slice(1))
  await close()
  await online({...apple,version:'2.0.0'},pear)
  await gift(0)
  await list('recent',updated)
  await choose(apple.id)
  await checkHeart(true)
  await close()
  assert.deepEqual(errors,[])
  console.log(channel,'gift count, per-game discovery, retry, delisting and version upgrade OK')
}finally{
  await browser.close()
}
