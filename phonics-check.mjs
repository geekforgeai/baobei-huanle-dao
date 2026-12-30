// node phonics-check.mjs  Optional: SOURCE=1, CASES=tablet,pad,portrait,landscape, SHOTS=0
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const { SOURCE, CASES, SHOTS, CHANNEL='chrome' } = process.env
const file = new URL(SOURCE==='1' ? './index.html' : './docs/index.html',import.meta.url)
const out = new URL('./.review/',import.meta.url)
const cases = [['tablet',1024,768],['pad',768,1024],['portrait',390,844],['landscape',844,390]]
  .filter(([name])=>!CASES || CASES.split(',').includes(name))
assert(cases.length,'No matching CASES')
if(SHOTS!=='0')await mkdir(out,{recursive:true})

const games=[
  {id:14,root:'.train-game',pick:'.train-pick',key:'letter',listen:'.train-listen'},
  {id:15,root:'.tone-game',pick:'.tone-slide',key:'tone',listen:'.tone-listen'}
]

async function exercise(browser,name,width,height){
  const full=name==='tablet'
  const page=await browser.newPage({viewport:{width,height},offline:true,isMobile:true,hasTouch:true})
  const errors=[]
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
  const el=s=>page.locator(s)
  const shot=tag=>SHOTS==='0'?null:page.screenshot({path:fileURLToPath(new URL('py54-'+name+'-'+tag+'.png',out))})
  const points=(i,n)=>page.waitForFunction(s=>document.querySelector('#score').textContent.replace(/\s/g,'')===s,i+'/'+n)
  const voice=k=>page.waitForFunction(k=>(document.querySelector('#islandVoice').dataset.playing||'')===k,k)
  const choice=(g,key)=>g.pick+'[data-'+g.key+'="'+key+'"]'
  async function center(s){
    const target=el(s)
    await target.waitFor()
    const r=await target.boundingBox()
    assert(r,s+' hidden')
    return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  // Moving illustrations need touch hit tests, without waiting for an animation to end.
  async function tap(s){
    const {x,y}=await center(s)
    assert(await el(s).evaluate((b,[x,y])=>b.contains(document.elementFromPoint(x,y)),[x,y]),s+' blocked')
    await page.touchscreen.tap(x,y)
  }
  async function dragCar(from){
    const a=await center(from),b=await center('.train-gap')
    const input=await page.context().newCDPSession(page)
    const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type,touchPoints})
    try{
      await touch('touchStart',a)
      for(let i=1;i<=6;i++)await touch('touchMove',{x:a.x+(b.x-a.x)*i/6,y:a.y+(b.y-a.y)*i/6})
      await touch('touchEnd')
    }finally{await input.detach()}
  }
  async function layout(g){
    const controls='#leaveGame,#gameSound,#againBtn,#tipBtn,#gamePrompt,'+g.pick+','+g.listen
    const clipped=await el(controls).evaluateAll(nodes=>nodes.filter(b=>{
      const r=b.getBoundingClientRect()
      return !r.width || !r.height || r.left < -1 || r.top < -1 || r.right > innerWidth+1 || r.bottom > innerHeight+1
    }).map(b=>b.id||b.className))
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  async function rotate(turn){
    const size=turn?{width:height,height:width}:{width,height}
    await page.setViewportSize(size)
    await page.waitForFunction(({width,height})=>innerWidth===width && innerHeight===height,size)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  }
  async function question(g,level,step){
    await el(g.root+'[data-step="'+step+'"]').waitFor()
    const {target,word,missing,syllable}=await el(g.root).evaluate(n=>({...n.dataset}))
    const answers=await el(g.pick).evaluateAll((ns,k)=>ns.map(n=>n.dataset[k]),g.key)
    assert.equal(answers.length,level+2)
    assert.equal(new Set(answers).size,answers.length)
    assert(answers.includes(target),'target missing: '+target)
    if(g.id===14){
      assert.match(word,/^[bpmfdtnl][aoiu]$/)
      assert.match(missing,/^[01]$/)
      if(level<2)assert.equal(Number(missing),1-level)
      assert.equal(word[missing],target)
    }else{
      assert.match(syllable,/^[a-z]+$/)
      for(const tone of answers)assert.match(tone,/^[1-4]$/)
    }
    const sound=g.id===14?'train_'+word:'tone_'+syllable+target
    return {sound,word,missing,right:choice(g,target),wrong:choice(g,answers.find(k=>k!==target))}
  }
  async function trial(g,level){
    const total=4+level
    const q=await question(g,level,0)
    await layout(g)
    await shot(g.id+'-start')
    await tap(g.listen)
    await voice(q.sound)
    await tap(q.wrong)
    await points(0,total)
    await voice(q.sound)
    await tap('#gamePrompt')
    await voice(q.sound)
    await tap('#gameSound')
    await voice('')
    assert.equal(await el('#gameSound').getAttribute('aria-pressed'),'false')
    assert(await el('#gamePrompt').isDisabled())
    await tap(q.wrong)
    await points(0,total)
    await rotate(true)
    const changed=await question(g,level,0)
    assert.equal(changed.sound,q.sound,'rotation changed the question')
    assert.equal(changed.right,q.right,'rotation changed the missing part')
    await tap('#tipBtn')
    await el(q.right+'.is-hint').waitFor()
    await points(0,total)
    await voice('')
    await shot(g.id+'-hint')
    await tap(q.right)
    await points(1,total)
    await voice('')
    await rotate(false)
    await tap('#againBtn')
    await points(0,total)
    // Exercise cancellation of the previous problem's delayed transition.
    await page.waitForTimeout(2600)
    await points(0,total)
    assert.equal(await el(g.root).getAttribute('data-step'),'0')
    await tap('#gameSound')
    assert.equal(await el('#gameSound').getAttribute('aria-pressed'),'true')
    await tap(g.listen)
    await voice((await question(g,level,0)).sound)
    await rotate(true)
    await layout(g)
    await rotate(false)
  }
  async function complete(g,level){
    const total=4+level,parts=new Set(),tones=new Set()
    for(let i=0;i<total;i++){
      const q=await question(g,level,i)
      if(!i){
        await layout(g)
        await shot(g.id+'-level'+level)
      }
      await tap(g.listen)
      await voice(q.sound)
      if(g.id===14 && level===1 && i===1)await dragCar(q.right)
      else await tap(q.right)
      await points(i+1,total)
      assert(await el('#gamePrompt').isDisabled(),'Do not interrupt the demonstration with a second replay')
      if(g.id===15 && level===0)await voice('guide'+q.sound.at(-1))
      if(g.id===15)tones.add(q.sound.at(-1))
      if(g.id===14){
        parts.add(q.missing)
        await voice('join_'+q.word)
      }
    }
    if(g.id===15)assert.equal(tones.size,4,'A round should introduce every tone')
    if(g.id===14 && level===2)assert.equal(parts.size,2,'challenge should practise both parts')
    await el('#victory').waitFor()
    assert.equal(await el('#play').getAttribute('data-level'),String(level))
    if(level===2)await el('#homeBtn').tap()
    else await el('#nextBtn').tap()
  }
  try{
    await page.goto(file.href)
    if(full){
      const broken=await page.evaluate(async()=>{
        const ctx=new OfflineAudioContext(1,24000,24000),issues=[]
        const keys=new Set(['card14','card15','win14','win15'])
        for(const {key} of window.trainWords){
          keys.add('train_'+key)
          keys.add('join_'+key)
        }
        for(const k of Object.keys(window.islandClips))if(k.startsWith('tone_'))keys.add(k)
        for(const k of keys){
          try{
            const b=await ctx.decodeAudioData(Uint8Array.from(atob(window.islandClips[k]),s=>s.charCodeAt(0)).buffer)
            if(!b.getChannelData(0).some(x=>Math.abs(x)>.01))issues.push(k)
          }catch{issues.push(k)}
        }
        return issues
      })
      assert.deepEqual(broken,[],'Missing or silent recordings')
    }
    for(const g of games){
      const first=full?0:2
      await tap('#openPinyin')
      await el('#pinyinHub').waitFor()
      assert.equal(await el('#pinyinHub [data-card]').count(),6)
      assert.equal(await el('#pinyinHub .py-soon').count(),0)
      if(g.id===14)await shot('hub')
      await tap('#pinyinHub [data-card="'+g.id+'"]')
      await el('#startGame').waitFor()
      await el('#sheet [data-level="'+first+'"]').tap()
      await el('#startGame').tap()
      for(let level=first;level<=2;level++){
        await el('#play[open][data-game="'+g.id+'"][data-level="'+level+'"]').waitFor()
        await points(0,4+level)
        if(level===first)await trial(g,level)
        if(full)await complete(g,level)
        else{
          await tap('#leaveGame')
          await el('#close').tap()
          await tap('#pyBack')
        }
      }
      await el('#openPinyin').waitFor()
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),'2')
    await tap('#stars')
    await el('.book-stats').waitFor()
    const stats=await el('.book-stats b').allTextContents()
    assert.deepEqual(stats.map(s=>s.replace(/\s/g,'')),['2/18',full?'6/54':'0/54'])
    for(const {id} of games)assert.equal(await el('#sheet [data-card="'+id+'"] .bead.lit').count(),full?3:0)
    await shot('album')
    assert.deepEqual(errors,[])
    console.log(name,full?'six levels and stars':'rotation, sound and restart','offline OK')
  }catch(error){
    console.error(name,errors,await el('#score').textContent().catch(()=>null))
    await shot('failure').catch(()=>{})
    throw error
  }finally{await page.close()}
}
const browser=await chromium.launch({channel:CHANNEL,headless:true})
try{for(const item of cases)await exercise(browser,...item)}
finally{await browser.close()}
