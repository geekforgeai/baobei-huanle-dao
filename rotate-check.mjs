// Rotate during real gameplay. SOURCE=1 tests index.html. CHANNEL=webkit uses
// WebKit touch taps and mouse drags, Chrome uses touch for both. GAMES=3,8
// narrows a run, SHOTS=1 keeps both orientations for each selected game.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium,webkit } from 'playwright-core'

const {SOURCE,CHANNEL='chrome',GAMES,SHOTS}=process.env
const url=new URL(SOURCE==='1'?'./index.html':'./宝贝欢乐岛.html',import.meta.url)
const dir=new URL('./.review/',import.meta.url)
const land=[0,0,1,1,1,2,2,2,3,3,4,4]
const selected=land.map((_,id)=>id).filter(id=>!GAMES||GAMES.split(',').map(Number).includes(id))
const wide={width:1024,height:768}, tall={width:768,height:1024}
assert(selected.length,'No games selected')
await mkdir(dir,{recursive:true})

async function run(browser,id){
  const page=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,offline:true})
  const input=CHANNEL==='webkit'?null:await page.context().newCDPSession(page)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request')})
  page.setDefaultTimeout(6000)
  const el=s=>page.locator(s)
  const tap=s=>el(s).first().tap()
  const attr=(s,key)=>el(s).getAttribute('data-'+key)
  const score=()=>el('#score').textContent()
  const points=n=>page.waitForFunction(i=>parseInt(document.querySelector('#score').textContent,10)===i,n)
  const shot=key=>page.screenshot({path:fileURLToPath(new URL('rotate45-'+CHANNEL+'-'+id+'-'+key+'.png',dir))})
  const point=async(s,x,y)=>{
    const r=await el(s).boundingBox()
    assert(r,s+' should be visible')
    return {x:r.x+x*r.width,y:r.y+y*r.height}
  }
  async function hold(a,b){
    if(input){
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]})
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[b]})
    }else{
      await page.mouse.move(a.x,a.y)
      await page.mouse.down()
      await page.mouse.move(b.x,b.y)
    }
    await page.waitForTimeout(140)
  }
  async function lift(){
    if(input)await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.mouse.up()
  }
  async function layout(){
    // Controls can still be in the viewport while an overlay blocks them.
    const issues=await page.evaluate(()=>{
      const out=[]
      for(const e of document.querySelectorAll('#play .gamebar button,#gamePrompt,#score,#board button,#board .paint-paper,#board .race-track')){
        const style=getComputedStyle(e)
        if(e.closest('dialog:not([open])')||e.hidden||style.display==='none'||style.visibility==='hidden')continue
        const r=e.getBoundingClientRect(), label=e.id||e.className
        if(!r.width||!r.height||r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(label+' clipped')
        if(!e.disabled&&e.matches('button,.paint-paper')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))out.push(label+' blocked')
      }
      return out
    })
    assert.deepEqual(issues,[])
  }
  async function rotate(size,afterResize){
    const before=await score()
    await page.setViewportSize(size)
    await page.waitForFunction(s=>innerWidth===s.width&&innerHeight===s.height,size)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    if(afterResize)await afterResize()
    else assert.equal(await score(),before,'Rotation changed the score')
    await layout()
    if(id===0)await el('.pairs-table').evaluate(async table=>{
      const turns=table.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity)
      await Promise.allSettled(turns.map(a=>a.finished))
    })
    if(SHOTS==='1')await shot(size===tall?'portrait':'landscape')
  }
  // Some WebKit builds show both sides of a 3D card at once even though
  // its data-state and computed backface-visibility are correct. Inspect
  // actual pixels on an unflipped card and its partner, after transitions.
  async function checkCard(selector,hidden){
    const data=await el(selector).first().screenshot({animations:'disabled'})
    const share=await page.evaluate(async b64=>{
      const img=new Image()
      img.src='data:image/png;base64,'+b64
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=60
      const c=canvas.getContext('2d')
      c.drawImage(img,0,0,60,60)
      const rgba=c.getImageData(0,0,60,60).data
      let teal=0
      for(let i=0;i<rgba.length;i+=4){
        const r=rgba[i],g=rgba[i+1],b=rgba[i+2]
        if(g>120&&b>130&&g-r>60&&b-r>60)teal++
      }
      return teal/3600
    },data.toString('base64'))
    assert(hidden?share>.36:share<.15,selector+' unexpected back color coverage '+share.toFixed(2))
  }
  async function pairs(){
    const first=await el('.pairs-card').first().getAttribute('data-animal')
    const card='.pairs-card[data-animal="'+first+'"]'
    await checkCard(card,true)
    await tap(card)
    await rotate(tall)
    assert.equal(await el(card+'[data-state=up]').count(),1)
    await checkCard(card+'[data-state=up]',false)
    await checkCard(card+'[data-state=back]',true)
    await tap(card+'[data-state=back]')
    await points(1)
    await rotate(wide)
    assert.equal(await el(card+'[data-state=done]').count(),2)
    await checkCard(card+'[data-state=done]',false)
    await checkCard('.pairs-card[data-state=back]',true)
  }
  async function spot(){
    for(const [i,size] of [tall,wide].entries()){
      await tap('[data-spot="'+i+'"]')
      await points(i+1)
      await rotate(size)
      assert.equal(await el('.spot-object.is-found').count(),2*(i+1))
    }
  }
  async function fruit(){
    const key=await attr('.fruit-shop','want'),n=Number(await attr('.fruit-shop','remaining'))
    for(const [i,size] of [tall,wide].entries()){
      await tap('.fruit-pick[data-fruit="'+key+'"]')
      await rotate(size)
      assert.equal(await attr('.fruit-shop','want'),key)
      assert.equal(Number(await attr('.fruit-shop','remaining')),n-i-1)
    }
  }
  async function puzzle(){
    for(const [i,size] of [tall,wide].entries()){
      const tile='.puzzle-piece[data-piece="'+i+'"]'
      await tap(tile)
      await rotate(size)
      assert.equal(await el(tile).getAttribute('aria-pressed'),'true')
      await tap('.puzzle-slot[data-slot="'+i+'"]')
      await points(i+1)
    }
  }
  async function maze(){
    for(const size of [tall,wide]){
      await tap('#tipBtn')
      const next=await attr('.maze-cell.is-hint','cell')
      await tap('.maze-cell.is-hint')
      await rotate(size)
      assert.equal(await attr('.maze-field','current'),next)
    }
  }
  async function mole(){
    for(const [i,size] of [tall,wide].entries()){
      await tap('.mole-hole.is-up')
      await points(i+1)
      await rotate(size)
    }
  }
  async function race(){
    const game='.race-game'
    const current=await attr(game,'lane'),target=await attr(game,'target')
    await tap('.race-pause')
    await rotate(tall)
    assert.equal(await attr(game,'paused'),'true')
    assert.equal(await attr(game,'target'),target)
    await tap('.race-resume')
    for(let n=0;n<Math.abs(current-target);n++)await tap(+target>+current?'.race-right':'.race-left')
    await points(1)
    await rotate(wide)
    assert.equal(await attr(game,'lane'),target)
  }
  async function blocks(){
    await tap('#tipBtn')
    await tap('.block-target')
    await points(1)
    await el('.blocks-game[data-state=ready]').waitFor()
    await tap('#tipBtn')
    const b=await point('.block-pick.is-hint',.5,.5)
    await hold(b,{x:b.x-60,y:b.y})
    await el('.block-ghost').waitFor()
    await rotate(tall)
    await lift()
    await el('.block-ghost').waitFor({state:'detached'})
    await el('.blocks-game[data-state=ready]').waitFor()
    await points(1)
    await tap('#tipBtn')
    await tap('.block-target')
    await points(2)
    await rotate(wide)
  }
  async function paint(){
    const sheet=el('.paint-paper')
    const snapshot=()=>sheet.evaluateHandle(c=>c.toDataURL())
    const matches=handle=>sheet.evaluate((c,h)=>c.toDataURL()===h,handle)
    const blank=await snapshot()
    await hold(await point('.paint-paper',.28,.32),await point('.paint-paper',.48,.32))
    const art=await snapshot()
    assert(!await matches(blank),'Stroke missing')
    await rotate(tall,async()=>{
      await lift()
      await points(1)
      assert(await matches(art),'Rotation added a stray line to the drawing')
    })
    await rotate(wide)
    assert(await matches(art),'Artwork changed after returning to landscape')
    await tap('.paint-undo')
    assert(await matches(blank),'Undo failed after rotation')
    await art.dispose()
    await blank.dispose()
  }
  async function drums(){
    await tap('.drums-family')
    for(const [i,size] of [tall,wide].entries()){
      await tap('.drum-pad[data-drum="'+i+'"]')
      await rotate(size)
      assert.equal(await attr('.drums-stage','step'),String(i+1))
      assert.equal(await attr('.drums-stage','mode'),'family')
    }
    for(const i of [2,1])await tap('.drum-pad[data-drum="'+i+'"]')
    await el('.drums-stage[data-state=play]').waitFor()
    for(const i of [0,1,2,1])await tap('.drum-pad[data-drum="'+i+'"]')
    await points(1)
  }
  async function act(){
    await tap('.act-reveal')
    const key=await attr('.act-secret','animal')
    await rotate(tall)
    await el('.act-stage[data-phase=cover]').waitFor()
    assert.equal(await el('.act-secret,[data-animal]').count(),0)
    await tap('.act-reveal')
    assert.equal(await attr('.act-secret','animal'),key)
    await tap('.act-hide')
    await rotate(wide)
    await tap('.act-choice[data-animal="'+key+'"]')
    await points(1)
  }
  async function duel(){
    const key=await attr('.duel-game','target')
    const select=i=>tap('.duel-side[data-side="'+i+'"] .duel-pick[data-animal="'+key+'"]')
    await select(0)
    await rotate(tall)
    assert.equal(await attr('.duel-side[data-side="0"]','found'),'true')
    await select(1)
    await points(1)
    await rotate(wide)
  }
  try{
    await page.goto(url.href)
    await tap('#sound')
    await el('.land').nth(land[id]).tap()
    await tap('#sheet [data-card="'+id+'"]')
    const level=id===5||id===6?0:2
    await tap('#sheet [data-level="'+level+'"]')
    await tap('#startGame')
    await el('#play[open] #board > *').first().waitFor()
    await layout()
    await [pairs,spot,fruit,puzzle,maze,mole,race,blocks,paint,drums,act,duel][id]()
    assert.deepEqual(errors,[])
    console.log(id,await el('#gameTitle').textContent(),await score(),'OK')
  }catch(e){
    console.error(id,errors,await el('#gamePrompt').textContent().catch(()=>''),e.message)
    await shot('failed').catch(()=>{})
    throw e
  }finally{await page.close()}
}

const browser=CHANNEL==='webkit'?await webkit.launch({headless:true}):await chromium.launch({channel:CHANNEL,headless:true})
try{
  const failures=[]
  for(const id of selected){
    try{await run(browser,id)}
    catch{failures.push(id)}
  }
  assert.deepEqual(failures,[],'Failed game IDs '+failures.join(','))
  console.log(CHANNEL,selected.length,'offline landscape → portrait → landscape checks passed')
}finally{await browser.close()}
