// node learn-check.mjs  Optional: SOURCE=1, CASES=tablet,pad,portrait,landscape, SHOTS=0
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const { SOURCE, CASES, SHOTS, CHANNEL='chrome' }=process.env
const file=new URL(SOURCE==='1'?'./index.html':'./docs/index.html',import.meta.url)
const out=new URL('./.review/',import.meta.url)
const cases=[['tablet',1024,768],['pad',768,1024],['portrait',390,844],['landscape',844,390]]
  .filter(([name])=>!CASES||CASES.split(',').includes(name))
assert(cases.length,'No matching CASES')
if(SHOTS!=='0')await mkdir(out,{recursive:true})
const games=[
  {id:16,root:'.picture-game',listen:'.picture-listen',base:4},
  {id:17,root:'.trace-game',listen:'.trace-listen',base:3}
]
const letters='aoeiuvbpmfdtnl'
const pictureKeys=['train_ba','train_bi','train_bu','train_mi','train_mu','train_tu','train_li','tone_ma3','tone_yi1','tone_yi3']
const pick=k=>'.picture-pick[data-key="'+k+'"]'

async function exercise(browser,name,width,height){
  const full=name==='tablet',errors=[]
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,offline:true})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
  const input=await page.context().newCDPSession(page)
  const loc=s=>page.locator(s)
  const shot=tag=>SHOTS==='0'?null:page.screenshot({path:fileURLToPath(new URL('py55-'+name+'-'+tag+'.png',out))})
  const points=(i,n)=>page.waitForFunction(v=>document.querySelector('#score').textContent.replace(/\s/g,'')===v,i+'/'+n)
  const voice=k=>page.waitForFunction(v=>(document.querySelector('#islandVoice').dataset.playing||'')===v,k)
  async function tap(selector){
    const button=loc(selector)
    await button.waitFor()
    const {x,y,hit}=await button.evaluate(b=>{
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,hit:b.contains(document.elementFromPoint(x,y))}
    })
    assert(hit,selector+' blocked')
    await page.touchscreen.tap(x,y)
  }
  async function layout(g){
    const selectors='#leaveGame,#gameSound,#againBtn,#tipBtn,#gamePrompt,.picture-pick,'+g.listen
    const clipped=await loc(selectors).evaluateAll(nodes=>nodes.filter(b=>{
      const r=b.getBoundingClientRect()
      return !r.width||!r.height||r.left < -1||r.top < -1||r.right>innerWidth+1||r.bottom>innerHeight+1
    }).map(b=>b.id||b.className))
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  async function rotate(turn){
    const size=turn?{width:height,height:width}:{width,height}
    await page.setViewportSize(size)
    await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,size)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  }
  // Recalculate CSS pixel positions after each rotation. Horizontal or vertical
  // paths can have zero-size DOM boxes, so use the actual SVG geometry.
  async function pathPoints(index){
    const guide=loc('.trace-game .trace-guide').nth(index)
    await guide.waitFor({state:'attached'})
    return guide.evaluate(path=>{
      const m=path.getScreenCTM(),length=path.getTotalLength()
      const count=length<5?0:Math.max(12,Math.ceil(length*Math.hypot(m.a,m.b)/10))
      return Array.from({length:count+1},(_,i)=>{
        const {x,y}=path.getPointAtLength(count?length*i/count:0).matrixTransform(m)
        if(!(x>=0&&x<innerWidth&&y>=0&&y<innerHeight))throw Error('Off-screen trace point '+[x,y])
        return {x,y}
      })
    })
  }
  async function draw([start,...rest]){
    if(!rest.length)return page.touchscreen.tap(start.x,start.y)
    const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type,touchPoints})
    await touch('touchStart',start)
    try{for(const pt of rest)await touch('touchMove',pt)}
    finally{await touch('touchEnd')}
    // Chrome suppresses the synthetic click immediately after a drag gesture.
    // Leave time to move the finger to the next start dot or control.
    await page.waitForTimeout(180)
  }
  async function question(g,level,step){
    await loc(g.root+'[data-step="'+step+'"]').waitFor()
    const {target,letter,stroke}=await loc(g.root).evaluate(b=>({...b.dataset}))
    if(g.id===16){
      const answers=await loc('.picture-pick').evaluateAll(buttons=>buttons.map(b=>b.dataset.key))
      assert.equal(answers.length,level+2)
      assert.equal(new Set(answers).size,answers.length)
      assert(answers.includes(target),'Missing correct picture choice')
      for(const key of answers)assert(pictureKeys.includes(key),'Unknown picture key '+key)
      return {sound:target,right:pick(target),wrong:pick(answers.find(k=>k!==target))}
    }
    assert.equal(letter?.length,1)
    assert(letters.includes(letter),'Unknown letter '+letter)
    assert.equal(stroke,'0','New letter must start at stroke 0')
    const count=await loc('.trace-game .trace-guide').count()
    assert(count>=1&&count<=4,'Unexpected stroke count for '+letter)
    return {sound:'py_'+letter,count}
  }
  async function incorrect(q,total){
    if(q.wrong){
      await tap(q.wrong)
      await voice(q.sound)
      await tap('#gamePrompt')
      await voice(q.sound)
    }else{
      // A short scribble starting away from the start dot must never score.
      const path=await pathPoints(0)
      const middle=Math.floor(path.length/2)
      if(middle)await draw(path.slice(middle,middle+3))
      else await draw([{x:path[0].x+30,y:path[0].y+40},{x:path[0].x+35,y:path[0].y+40}])
      assert.equal(await loc('.trace-game').getAttribute('data-stroke'),'0')
    }
    await points(0,total)
  }
  async function solve(q,step,total){
    if(q.right)await tap(q.right)
    else for(let i=0;i<q.count;i++){
      await loc('.trace-game[data-step="'+step+'"][data-stroke="'+i+'"]').waitFor()
      await points(step,total)
      await draw(await pathPoints(i))
    }
    await points(step+1,total)
  }
  async function trial(g,level){
    const total=g.base+level,q=await question(g,level,0)
    await layout(g)
    await shot(g.id+'-start')
    await tap(g.listen)
    await voice(q.sound)
    await incorrect(q,total)
    await tap('#gameSound')
    await voice('')
    assert.equal(await loc('#gameSound').getAttribute('aria-pressed'),'false')
    assert(await loc('#gamePrompt').isDisabled())
    await rotate(true)
    const rotated=await question(g,level,0)
    assert.equal(rotated.sound,q.sound,'Rotation changed the question')
    assert.equal(rotated.count,q.count,'Rotation changed the strokes')
    await layout(g)
    await tap('#tipBtn')
    await loc((q.right||g.root)+'.is-hint').waitFor()
    await points(0,total)
    await voice('')
    await shot(g.id+'-hint')
    await solve(rotated,0,total)
    await voice('')
    // Let the touchend synthesize the button click before resizing the viewport.
    if(g.id===17)await page.waitForTimeout(350)
    await loc('#againBtn').tap()
    await points(0,total)
    await rotate(false)
    await points(0,total)
    // The transition of the previously solved question must be cancelled.
    await page.waitForTimeout(2600)
    await points(0,total)
    const next=await question(g,level,0)
    await tap('#gameSound')
    assert.equal(await loc('#gameSound').getAttribute('aria-pressed'),'true')
    await tap(g.listen)
    await voice(next.sound)
  }
  async function complete(g,level){
    const total=g.base+level
    for(let i=0;i<total;i++){
      const q=await question(g,level,i)
      if(!i){
        await layout(g)
        await shot(g.id+'-level'+level)
      }
      await tap(g.listen)
      await voice(q.sound)
      await solve(q,i,total)
    }
    await loc('#victory').waitFor()
    assert.equal(await loc('#play').getAttribute('data-level'),String(level))
    await loc(level===2?'#homeBtn':'#nextBtn').tap()
  }
  try{
    await page.goto(file.href)
    if(full){
      const missing=await page.evaluate(keys=>keys.filter(k=>!window.islandClips[k]||!window.islandLines[k]),
        [...pictureKeys,...Array.from(letters,k=>'py_'+k),'card16','card17','win16','win17'])
      assert.deepEqual(missing,[],'Missing recordings or captions')
    }
    for(const g of games){
      const first=full?0:2
      await tap('#openPinyin')
      await loc('#pinyinHub').waitFor()
      assert.equal(await loc('#pinyinHub [data-card]').count(),6)
      assert.equal(await loc('#pinyinHub .py-soon').count(),0)
      if(g.id===16)await shot('hub')
      await tap('#pinyinHub [data-card="'+g.id+'"]')
      await loc('#startGame').waitFor()
      await loc('#sheet [data-level="'+first+'"]').tap()
      await loc('#startGame').tap()
      for(let level=first;level<=2;level++){
        await loc('#play[open][data-game="'+g.id+'"][data-level="'+level+'"]').waitFor()
        await points(0,g.base+level)
        if(level===first)await trial(g,level)
        if(full)await complete(g,level)
        else{
          await tap('#leaveGame')
          await loc('#close').tap()
          await tap('#pyBack')
        }
      }
      await loc('#openPinyin').waitFor()
    }
    await page.reload()
    assert.equal(await loc('#count').textContent(),'2')
    await tap('#stars')
    await loc('.book-stats').waitFor()
    const stats=await loc('.book-stats b').allTextContents()
    assert.deepEqual(stats.map(s=>s.replace(/\s/g,'')),['2/18',full?'6/54':'0/54'])
    for(const {id} of games)assert.equal(await loc('#sheet [data-card="'+id+'"] .bead.lit').count(),full?3:0)
    await shot('album')
    assert.deepEqual(errors,[])
    console.log(name,full?'six levels, touch strokes and stars':'rotation, sound, touch and restart','offline OK')
  }catch(error){
    console.error(name,errors,await loc('#score').textContent().catch(()=>null),
      await loc('.picture-game,.trace-game').evaluateAll(nodes=>nodes.map(b=>({...b.dataset}))).catch(()=>null))
    await shot('failure').catch(()=>{})
    throw error
  }finally{await page.close()}
}

const browser=await chromium.launch({channel:CHANNEL,headless:true})
try{for(const item of cases)await exercise(browser,...item)}
finally{await browser.close()}
