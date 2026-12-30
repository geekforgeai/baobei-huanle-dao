// Offline checks for the three 4.3 games. Run with node play-check.mjs.
// Optional: CHANNEL=msedge, SOURCE=1, CASES=desktop,tablet, GAMES=race,blocks,paint,
// SHOTS=0 or SOUND=0. SOURCE=1 uses the development page instead of the release.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const output=new URL('./.review/',import.meta.url)
const url=new URL(process.env.SOURCE==='1'?'index.html':'宝贝欢乐岛.html',import.meta.url)
const include=filter=>item=>!filter||filter.split(',').includes(item[0])
const sizes=[
  ['desktop',1280,720,0],['tablet',1024,768,2],['pad',768,1024,1],
  ['portrait',390,844,1],['landscape',844,390,2],['mini',320,568,2],['short',568,320,0]
].filter(include(process.env.CASES))
const games=[
  ['paint',8,'神奇画板','.paint-studio'],['blocks',7,'积木大挑战','.blocks-game'],
  ['race',6,'小小赛车手','.race-game']
].filter(include(process.env.GAMES))
assert(sizes.length&&games.length,'No matching CASES or GAMES')
await mkdir(output,{recursive:true})

async function run(browser,[name,width,height,level]){
  const touch=name!=='desktop'
  const voice=process.env.SOUND!=='0'&&name!=='mini'
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true,acceptDownloads:true})
  const cdp=await page.context().newCDPSession(page)
  const errors=[]
  page.setDefaultTimeout(7500)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network access '+r.url().slice(0,100))})
  const el=s=>page.locator(s)
  const tap=s=>touch?el(s).tap():el(s).click()
  const pick=id=>'#sheet [data-card="'+id+'"]'
  const tier=n=>'#sheet [data-level="'+n+'"]'
  const score=(done,total)=>page.waitForFunction(v=>document.querySelector('#score').textContent.replace(/\s/g,'')===v,done+'/'+total)
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const shot=async key=>{
    if(process.env.SHOTS!=='0')await page.screenshot({path:fileURLToPath(new URL('play43-'+name+'-'+key+'.png',output))})
  }
  async function playing(...keys){
    if(!voice)return
    await page.waitForFunction(list=>list.includes(document.querySelector('#islandVoice').dataset.playing||''),keys)
  }
  async function fit(selector){
    const clipped=await el(selector).evaluateAll(nodes=>{
      if(!nodes.length)return ['missing controls']
      return nodes.filter(n=>{
        const r=n.getBoundingClientRect()
        return r.width<1||r.height<1||r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(n=>n.id||n.className)
    })
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  async function rotate(landscape){
    await page.setViewportSize(landscape?{width:height,height:width}:{width,height})
    await frame()
  }
  async function point(selector,x=.5,y=.5){
    const b=await el(selector).boundingBox()
    assert(b,selector+' not visible')
    return {x:b.x+x*b.width,y:b.y+y*b.height}
  }
  const sendTouch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const pageAway=()=>page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
  })
  async function drag(start,end){
    if(!touch){
      await page.mouse.move(start.x,start.y)
      await page.mouse.down()
      await page.mouse.move(end.x,end.y,{steps:9})
      await page.mouse.up()
      return
    }
    await sendTouch('touchStart',start)
    for(let i=1;i<=9;i++)await sendTouch('touchMove',{x:start.x+(end.x-start.x)*i/9,y:start.y+(end.y-start.y)*i/9})
    // A high-velocity simulated flick can suppress the following tap in Chromium.
    await page.waitForTimeout(110)
    await sendTouch('touchEnd')
  }
  // Check document/window handlers without instrumenting or changing game code.
  async function listeners(){
    const {result,exceptionDetails}=await cdp.send('Runtime.evaluate',{
      expression:`[window,document].map(target=>Object.entries(getEventListeners(target))
        .filter(([name])=>/^(key|pointer|mouse|touch|visibility|resize|orientation|pagehide)/.test(name))
        .map(([name,items])=>[name,items.length]).sort())`,
      includeCommandLineAPI:true,returnByValue:true
    })
    assert(!exceptionDetails,exceptionDetails?.text)
    return result.value
  }

  async function race(total){
    const controls='.race-track,.race-left,.race-right,.race-pause,.race-car'
    const field=el('.race-game')
    const state=()=>field.evaluate(n=>({...n.dataset}))
    const lane=i=>el('.race-game[data-lane="'+i+'"]').waitFor()
    const initial=await state()
    assert.equal(initial.unlocked,'1')
    assert.notEqual(initial.lane,initial.target)
    await fit(controls)
    await tap('.race-pause')
    await el('.race-game[data-paused=true]').waitFor()
    const frozen=await state()
    await page.keyboard.press(frozen.lane==='0'?'ArrowRight':'ArrowLeft')
    if(name==='tablet'){
      await rotate(true)
      await fit(controls)
      await rotate(false)
    }
    assert.equal((await state()).lane,frozen.lane)
    assert.equal((await state()).target,frozen.target)
    await tap('.race-pause')
    await el('.race-game[data-paused=false]').waitFor()
    if(name==='tablet'){
      await sendTouch('touchStart',await point('.race-track'))
      await rotate(true)
      await sendTouch('touchEnd')
      assert.equal((await state()).lane,frozen.lane,'rotation moved the car')
      await rotate(false)
      await pageAway()
      assert.equal((await state()).paused,'true','race resumed after leaving the page')
      await tap('.race-resume')
      assert.equal((await state()).paused,'false')
    }
    const sign=+frozen.lane===2?-1:1
    if(touch){
      await drag(await point('.race-track',.5,.43),await point('.race-track',.5+sign*.21,.43))
    }else await page.keyboard.press(sign>0?'ArrowRight':'ArrowLeft')
    await lane(+frozen.lane+sign)
    await tap(sign>0?'.race-left':'.race-right')
    await lane(frozen.lane)
    await tap('#againBtn')
    await score(0,total)
    await tap('#tipBtn')
    await playing('hint6')
    await el('.race-game.is-guided').waitFor()
    await shot('race')
    for(let n=1;n<=total;n++){
      const {target,lane:current}=await state()
      assert(['0','1','2'].includes(target),'invalid star lane')
      for(let i=0;i<Math.abs(target-current);i++)await tap(+target>+current?'.race-right':'.race-left')
      await lane(target)
      await score(n,total)
    }
  }

  async function blocks(total){
    const stock='.block-pick:enabled'
    const ready=()=>el('.blocks-game[data-state=ready]').waitFor()
    await ready()
    const first=await el(stock).first().boundingBox()
    if(name==='tablet'){
      await sendTouch('touchStart',{x:first.x+first.width/2,y:first.y+first.height/2})
      await sendTouch('touchMove',await point('.block-zone'))
      await el('.block-ghost').waitFor()
      await pageAway()
      assert.equal(await el('.block-ghost').count(),0,'interrupted drag remained on the tray')
      await sendTouch('touchEnd')
      await score(0,total)
    }
    await drag({x:first.x+first.width/2,y:first.y+first.height/2},await point('.block-zone',.95,.5))
    await ready()
    await score(0,total)
    for(let n=1;n<=total;n++){
      await ready()
      if(n===2&&name==='pad'){
        await rotate(true)
        await score(1,total)
        await fit(stock+',.block-zone,.block-target')
        await rotate(false)
      }
      await tap('#tipBtn')
      if(n===1)await playing('hint7')
      const source='.block-pick.is-hint:enabled',target='.block-target.is-hint'
      await el(source).waitFor()
      await el(target).waitFor()
      await fit(stock+',.block-zone,.block-target')
      if(n===total)await shot('blocks')
      if(n===1)await drag(await point(source),await point(target))
      else if(!touch&&n===2){
        await el(source).press('Enter')
        await el('.block-target').press('Enter')
      }else{
        await tap(source)
        await el('.block-pick[aria-pressed=true]').waitFor()
        await tap('.block-target')
      }
      await score(n,total)
    }
  }

  async function paint(total){
    const paper='canvas.paint-paper'
    const controls=paper+',.paint-color,.paint-studio [data-tool],.paint-undo,.paint-theme,.paint-album,.paint-finish,.paint-save'
    const snapshot=()=>el(paper).evaluateHandle(c=>c.toDataURL())
    const matches=async old=>el(paper).evaluate((c,s)=>s===c.toDataURL(),old)
    const tool=name=>tap('.paint-studio [data-tool="'+name+'"]')
    async function dot(x,y){
      const pos=await point(paper,x,y)
      if(touch)await page.touchscreen.tap(pos.x,pos.y)
      else await page.mouse.click(pos.x,pos.y)
    }
    await fit(controls)
    await tap('#tipBtn')
    await playing('hint8')
    await tool('brush')
    const blank=await snapshot()
    await drag(await point(paper,.17,.25),await point(paper,.78,.7))
    await score(1,total)
    assert(!await matches(blank),'brush did not draw')
    assert(!await el('#victory').isVisible(),'must finish manually')
    if(name==='tablet'||name==='portrait'){
      const art=await snapshot()
      await rotate(true)
      await fit(controls)
      assert(await matches(art),'art lost on rotation')
      await rotate(false)
      await pageAway()
      assert(await el(paper).evaluate(c=>JSON.parse(localStorage.getItem('happy-island.art.v1'))?.[0]===c.toDataURL()),'leaving the page lost the painting')
      await art.dispose()
    }
    await tap('.paint-undo')
    await score(0,total)
    assert(await matches(blank),'undo lost original picture')
    await blank.dispose()
    await tap('#leaveGame')
    assert.equal(await el(tier(level)+' .star').count(),0,'unfinished art earned a badge')
    await tap('#startGame')
    await score(0,total)
    await tool('fill')
    await dot(.92,.94)
    await score(1,total)
    await tool('rainbow')
    await drag(await point(paper,.08,.43),await point(paper,.28,.12))
    await score(Math.min(total,2),total)
    await tool('stamp')
    await dot(.8,.25)
    const art=await snapshot()
    await tool('eraser')
    await drag(await point(paper,.12,.37),await point(paper,.22,.2))
    assert(!await matches(art),'eraser did not change drawing')
    await tap('.paint-undo')
    assert(await matches(art),'undo of eraser did not restore drawing')
    await art.dispose()
    await tool('brush')
    const colors=el('.paint-color[data-color]')
    assert(await colors.count()>=2)
    if(touch)await colors.nth(1).tap()
    else await colors.nth(1).click()
    await dot(.43,.74)
    await dot(.57,.74)
    await score(total,total)
    assert(!await el('#victory').isVisible(),'target should leave time to keep drawing')
    await shot('paint')
    const pending=page.waitForEvent('download')
    await tap('.paint-save')
    const download=await pending
    assert.equal(await download.failure(),null)
    assert.match(download.suggestedFilename(),/\.png$/i)
    const bytes=[]
    for await(const chunk of await download.createReadStream())bytes.push(chunk)
    const png=Buffer.concat(bytes)
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.equal(png.readUInt32BE(16),1200)
    assert.equal(png.readUInt32BE(20),900)
    await tap('.paint-album')
    await el('dialog.paint-gallery[open] .paint-thumb').first().waitFor()
    await tap('.paint-gallery .paint-close')
    await tap('.paint-finish')
  }

  try{
    await page.goto(url.href)
    await frame()
    // Playwright installs global input helpers on the first waitForFunction.
    await page.waitForFunction(()=>document.getElementById('board')!==null)
    const baseline=await listeners()
    if(!voice)await tap('#sound')
    for(const [key,id,title,selector] of games){
      const total=level*2+(id===8?1:3)
      await tap('.land[aria-label="'+(id===8?'创意小屋':'欢乐游乐场')+'"]')
      await el(pick(id)+' .ready-game').waitFor()
      await tap(pick(id))
      await playing('card'+id)
      await tap(tier(level))
      await tap('#startGame')
      await el('#play[open][data-game="'+id+'"] '+selector).waitFor()
      await playing('intro'+id)
      assert.equal(await el('#gameTitle').textContent(),title)
      await score(0,total)
      await fit('#leaveGame,#gameTitle,#score,#gameSound,#tipBtn,#againBtn,#gamePrompt')
      await ({race,blocks,paint})[key](total)
      await el('#victory').waitFor()
      await playing('win'+id,...(level?['bravo','wow']:[]))
      await score(total,total)
      await fit('#replayBtn,#nextBtn,#homeBtn')
      if(name==='tablet')await shot(key+'-victory')
      if(level===2)await tap('#nextBtn')
      else{
        await tap(level===0?'#replayBtn':'#nextBtn')
        await score(0,total+(level===0?0:2))
        if(id===8){
          await tap('.paint-album')
          await el('dialog.paint-gallery[open] .paint-thumb').first().waitFor()
          await tap('.paint-gallery .paint-close')
          await tap('.paint-theme')
          await score(0,total+(level===0?0:2))
        }
        await tap('#leaveGame')
        await el(tier(level)+' .star').waitFor()
        await tap('#close')
      }
      await playing('')
      await frame()
      assert.equal(await el('#board > *').count(),0,'round left board elements behind')
      assert.deepEqual(await listeners(),baseline,'global input listeners leaked after '+key)
      assert.deepEqual(errors,[])
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),String(games.length))
    await tap('#stars')
    for(const [,id] of games){
      await tap(pick(id))
      assert.equal(await el(tier(level)+' .star').count(),1,'saved badge '+id)
      assert.equal(await el('#sheet [data-level] .star').count(),1,'unexpected extra badge '+id)
      if(id===6||id===8){
        await tap('#startGame')
        if(id===6){
          await el('.race-game[data-unlocked="2"]').waitFor()
          const car=await el('.race-game').getAttribute('data-car')
          await tap('.race-car')
          assert.notEqual(await el('.race-game').getAttribute('data-car'),car)
        }else{
          await tap('.paint-album')
          await el('dialog.paint-gallery[open] .paint-thumb').first().waitFor()
          await tap('.paint-gallery .paint-close')
        }
        await tap('#leaveGame')
      }
      await tap('#back')
    }
    await tap('#close')
    assert.deepEqual(errors,[])
    console.log(name,'level',level,'passed offline',games.map(g=>g[0]).join(', '))
  }catch(e){
    console.error(name,errors,await el('#gameTitle,#score,#gamePrompt').allTextContents().catch(()=>[]))
    await shot('failed').catch(()=>{})
    throw e
  }finally{await page.close()}
}

// A full device may still have an older save. Replaying must keep the new car in memory.
async function quotaCheck(browser){
  const page=await browser.newPage({offline:true,viewport:{width:1024,height:768}})
  page.setDefaultTimeout(5500)
  try{
    await page.addInitScript(()=>{
      const key='happy-island.race.v1'
      localStorage.setItem(key,JSON.stringify({unlocked:[0,2],car:2}))
      const original=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){
        if(k===key)throw new DOMException('Quota exceeded','QuotaExceededError')
        return original.call(this,k,v)
      }
    })
    await page.goto(url.href)
    await page.locator('.land').nth(2).click()
    await page.click('#sheet [data-card="6"]')
    await page.click('#startGame')
    await page.waitForSelector('.race-game[data-unlocked="2"]')
    for(let i=1;i<=3;i++){
      const [lane,want]=await page.locator('.race-game').evaluate(n=>[+n.dataset.lane,+n.dataset.target])
      for(let j=0;j<Math.abs(want-lane);j++)await page.click(want>lane?'.race-right':'.race-left')
      await page.waitForFunction(n=>document.getElementById('score').textContent.startsWith(n+' /'),i)
    }
    await page.click('#replayBtn')
    await page.waitForSelector('.race-game[data-unlocked="3"]')
    console.log('Full storage: car unlock survives replay')
  }finally{await page.close()}
}

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try{
  for(const item of sizes)await run(browser,item)
  if(games.some(([key])=>key==='race')&&sizes.some(([name])=>name==='desktop'))await quotaCheck(browser)
}finally{await browser.close()}
