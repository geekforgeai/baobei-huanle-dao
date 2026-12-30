// Run after node bundle.mjs. SOURCE=1 checks index.html instead.
// Optional: CHANNEL=msedge, CASES=portrait,landscape, SHOTS=0.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const output = new URL('./.review/',import.meta.url)
const url = new URL(process.env.SOURCE==='1'?'./index.html':'./宝贝欢乐岛.html',import.meta.url)
const cases = [
  {name:'desktop', width:1280,height:720,level:0},
  {name:'portrait',width:390, height:844,level:1},
  {name:'landscape',width:844,height:390,level:2},
  {name:'mini',width:320,height:568,level:2},
  {name:'short',width:568,height:320,level:0},
  {name:'tablet',width:1024,height:768,level:1},
  {name:'pad',width:768,height:1024,level:2}
].filter(c=>!process.env.CASES || process.env.CASES.split(',').includes(c.name))
assert(cases.length,'No matching CASES')
await mkdir(output,{recursive:true})

async function exercise(browser,{name,width,height,level}) {
  const touch = name!=='desktop'
  const page = await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true})
  const errors = []
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
  const el = query=>page.locator(query)
  const tap = query=>{
    const target = typeof query==='string' ? el(query) : query
    return touch ? target.tap() : target.click()
  }
  const shot = async label=>{
    if(process.env.SHOTS==='0')return
    // Let the initial card/celebration effects settle for visual review.
    if(label==='victory'||label==='spot'||label==='picker')await page.waitForTimeout(450)
    await page.screenshot({path:fileURLToPath(new URL('game-'+name+'-'+label+'.png',output))})
  }
  async function score(done,total){
    assert.equal((await el('#score').textContent()).replace(/\s/g,''),done+'/'+total,name+' score')
  }
  async function visibleControls(selector){
    const clipped = await el(selector).evaluateAll(nodes=>nodes.filter(node=>{
      const r=node.getBoundingClientRect()
      return !r.width||!r.height||r.left < -1||r.top < -1||r.right > innerWidth+1||r.bottom > innerHeight+1
    }).map(node=>node.id||node.className))
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  async function openGame(id,total,selector){
    await tap(el('.land').nth(id===5?2:0))
    await tap('#sheet [data-card="'+id+'"]')
    await tap('#sheet [data-level="'+level+'"]')
    await visibleControls('#sheet [data-level],#startGame')
    if(id===0)await shot('picker')
    await tap('#startGame')
    await el('#play[open] '+selector).first().waitFor()
    assert.equal(await el('#play').getAttribute('data-level'),String(level))
    await score(0,total)
    await visibleControls('#leaveGame,#againBtn,#tipBtn,#gameSound,'+selector)
  }
  async function finish(total){
    await el('#victory').waitFor()
    if(await el('#gameSound').getAttribute('aria-pressed')==='true'){
      await page.waitForFunction(()=>{
        const id=document.querySelector('#play').dataset.game
        const allowed=document.querySelector('#play').dataset.level==='0'?['win'+id]:['win'+id,'bravo','wow']
        return allowed.includes(document.querySelector('#islandVoice').dataset.playing)
      })
    }
    await score(total,total)
    await visibleControls('#replayBtn,#homeBtn')
    if(level===0)await shot('victory')
    if(level===1) {
      await tap('#nextBtn')
      await el('#play[data-level="2"]').waitFor()
    }else{
      await tap('#replayBtn')
      await score(0,total)
    }
    assert.equal(await el('#victory').isVisible(),false)
    await tap('#leaveGame')
    await el('#startGame').waitFor()
    assert.equal(await el('#sheet [data-level="'+level+'"] .star').count(),1)
    await tap('#close')
    assert.equal(await el('#play').isVisible(),false)
  }

  try {
    await page.goto(url.href)
    if(name!=='short')await tap('#sound')
    const pairs=[3,4,6][level]
    await openGame(0,pairs,'.pairs-card')
    const ids=await el('.pairs-card').evaluateAll(items=>items.map(b=>b.dataset.animal))
    const animals=[...new Set(ids)]
    assert.equal(animals.length,pairs)
    const pair=i=>el('.pairs-card[data-animal="'+animals[i]+'"]')
    if(level===0){
      for(const state of name==='short'?['false','true']:['true','false']){
        await tap('#gameSound')
        assert.equal(await el('#gameSound').getAttribute('aria-pressed'),state)
      }
      // A third tap cannot flip a card before the two unlike animals turn back.
      for(const i of [0,1,2])await tap(pair(i).first())
      assert.equal(await el('.pairs-card[data-state=up]').count(),2)
      await el('.pairs-card[data-state=up]').first().waitFor({state:'detached'})
      await score(0,pairs)
      await tap('#tipBtn')
      assert.equal(await el('.pairs-guide').count(),2)
    }
    for(let i=0;i<pairs;i++){
      assert.equal(await pair(i).count(),2)
      await tap(pair(i).first())
      if(i===0){
        await tap('#tipBtn')
        assert.equal(await pair(i).and(el('.pairs-guide')).count(),1)
      }
      await tap(pair(i).last())
      await score(i+1,pairs)
      if(i===1){await page.waitForTimeout(380);await shot('pairs')}
    }
    await finish(pairs)

    const spots=[3,4,5][level]
    await openGame(1,spots,'.spot-panel')
    assert.equal(await el('.spot-panel').count(),2)
    const both=i=>el('.spot-panel [data-spot="'+i+'"]')
    await el('.spot-panel').first().click({position:{x:30,y:12}})
    await score(0,spots)
    await tap(both(0).first())
    await both(0).last().evaluate(btn=>btn.click())
    await score(1,spots)
    await tap('#againBtn')
    await score(0,spots)
    assert.equal(await el('.spot-panel .is-found').count(),0)
    await tap('#tipBtn')
    await el('.spot-panel .is-hint').first().waitFor()
    for(let i=0;i<spots;i++){
      await tap(both(i).nth(i%2))
      await score(i+1,spots)
      assert.equal(await both(i).and(el('.is-found')).count(),2)
      if(i===0)await shot('spot')
    }
    await finish(spots)

    const moles=[6,8,10][level]
    await openGame(5,moles,'.mole-hole')
    const up='.mole-hole.is-up'
    if(level===0){
      // Leave during the delayed replacement and ensure the new round stays clean.
      await tap(up)
      await tap('#leaveGame')
      await tap('#startGame')
      await page.waitForTimeout(500)
      assert.equal(await el(up).count(),1)
      await score(0,moles)
    }
    await tap(el('.mole-hole:not(.is-up)').first())
    await score(0,moles)
    await tap('#tipBtn')
    await el(up+'.is-hinted').waitFor()
    await page.waitForTimeout(250)
    await shot('mole')
    for(let i=1;i<=moles;i++){
      await tap(up)
      await score(i,moles)
    }
    await finish(moles)
    if(name==='desktop'){
      // Exit after the final tap, with no time for the celebration callback.
      await tap(el('.land').first())
      await tap('#sheet [data-card="1"]')
      await tap('#sheet [data-level="1"]')
      await tap('#startGame')
      await el('.spot-panel').first().waitFor()
      await page.evaluate(()=>{
        document.querySelector('.spot-panel').querySelectorAll('[data-spot]').forEach(btn=>btn.click())
        document.getElementById('leaveGame').click()
      })
      await page.reload()
      await tap(el('.land').first())
      await tap('#sheet [data-card="1"]')
      assert.equal(await el('#sheet [data-level="1"] .star').count(),1)
      await tap('#close')
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),'3')
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('happy-island.lobby.v1')).badges)
    for(const game of [0,1,5])assert(saved.includes(game+'-'+level),'Missing saved badge for game '+game+' level '+level)
    await tap(el('.land').first())
    await tap('#sheet [data-card="0"]')
    assert.equal(await el('#sheet [data-level="'+level+'"] .star').count(),1)
    assert.deepEqual(errors,[])
    console.log(name,'level',level,'passed all three games offline')
  } catch(error) {
    console.error(name,errors)
    await shot('failure').catch(()=>{})
    throw error
  } finally {await page.close()}
}

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try {
  for(const item of cases)await exercise(browser,item)
} finally {await browser.close()}
