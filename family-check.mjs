// Offline 4.4 checks. Run with node family-check.mjs from the game directory.
// CASE (or CASES)=desktop,tablet,pad,portrait,landscape,mini,short
// GAMES=drums,act,duel (or 9,10,11), SOURCE=1, SOUND=0, SHOTS=0, CHANNEL=msedge
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const env=process.env
const output=new URL('./.review/',import.meta.url)
const url=new URL(env.SOURCE==='1'?'index.html':'宝贝欢乐岛.html',import.meta.url)
const selected=(filter,...ids)=>!filter||filter.split(',').some(item=>ids.includes(item.trim()))
const sizes=[
  ['desktop',1280,720,0],['tablet',1024,768,2],['pad',768,1024,1],
  ['portrait',390,844,1],['landscape',844,390,2],['mini',320,568,2],['short',568,320,0]
].filter(([name])=>selected(env.CASE||env.CASES,name))
const games=[
  ['drums',9,'音乐模仿秀','.drums-stage'],['act',10,'你演我猜','.act-stage'],
  ['duel',11,'亲子大比拼','.duel-game']
].filter(([key,id])=>selected(env.GAMES,key,String(id)))
assert(sizes.length&&games.length,'No matching CASE or GAMES')
if(env.SHOTS!=='0')await mkdir(output,{recursive:true})

async function run(browser,[name,width,height,level]){
  const touch=name!=='desktop', voice=env.SOUND!=='0'&&name!=='mini'
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true})
  const cdp=await page.context().newCDPSession(page)
  page.setDefaultTimeout(7500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
  const el=s=>page.locator(s)
  const tap=s=>touch?el(s).tap():el(s).click()
  const choose=s=>touch?tap(s):el(s).press('Enter')
  const card=id=>'#sheet [data-card="'+id+'"]'
  const tier=i=>'#sheet [data-level="'+i+'"]'
  const score=async(n,total)=>assert.equal((await el('#score').textContent()).replace(/\s/g,''),n+'/'+total)
  const animals=selector=>el(selector).evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.animal)))
  // The hint animation keeps bouncing. Tap its center without waiting for it to stop.
  async function center(selector){
    const r=await el(selector).boundingBox()
    assert(r,selector+' not visible')
    return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  async function touchButton(selector){
    const {x,y}=await center(selector)
    await page.touchscreen.tap(x,y)
  }
  async function playing(...keys){
    await page.waitForFunction(list=>list.includes(document.getElementById('islandVoice').dataset.playing||''),voice?keys:[''])
  }
  async function rotate(turn){
    await page.setViewportSize(turn?{width:height,height:width}:{width,height})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }
  async function shot(key){
    if(env.SHOTS!=='0')await page.screenshot({path:fileURLToPath(new URL('family44-'+name+'-'+key+'.png',output))})
  }
  async function fit(selector){
    const clipped=await el(selector).evaluateAll(nodes=>{
      if(!nodes.length)return ['no controls found']
      return nodes.filter(n=>{
        const r=n.getBoundingClientRect()
        return r.width<1||r.height<1||r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(n=>n.id||n.className)
    })
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  async function listeners(){
    const {result,exceptionDetails}=await cdp.send('Runtime.evaluate',{
      expression:'[window,document,screen.orientation].filter(Boolean).map(el=>Object.entries(getEventListeners(el)).filter(([k])=>/^(key|pointer|touch|mouse|resize|visibility|orientation|pagehide|change)/.test(k)).map(([k,v])=>[k,v.length]).sort())',
      includeCommandLineAPI:true,returnByValue:true
    })
    assert(!exceptionDetails,exceptionDetails?.text)
    return result.value
  }

  // Dispatch both fingers together. Confirm Chrome actually delivered two
  // concurrent contacts, one on each side, before checking game progress.
  async function together(selectors){
    const touchPoints=await Promise.all(selectors.map(async(s,id)=>({id,...await center(s)})))
    const observer=await page.evaluateHandle(()=>{
      let sides=[]
      function start(e){
        if(e.isTrusted&&e.touches.length===2)sides=Array.from(e.touches,t=>t.target.closest('.duel-side')?.dataset.side)
      }
      document.addEventListener('touchstart',start,{capture:true,passive:true})
      return ()=>{document.removeEventListener('touchstart',start,true);return sides.sort()}
    })
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    assert.deepEqual(await observer.evaluate(stop=>stop()),['0','1'],'two simultaneous touches')
    await observer.dispose()
  }

  async function duel(total){
    const count=[4,6,9][level], targets=new Set()
    const side=i=>'.duel-side[data-side="'+i+'"]'
    const controls='.duel-pick,.duel-goal,.duel-label'
    for(let n=0;n<total;n++){
      const round=el('.duel-game[data-state=ready][data-round="'+n+'"]')
      await round.waitFor()
      const target=Number(await round.getAttribute('data-target'))
      assert(!targets.has(target),'repeated target')
      targets.add(target)
      const picks=[0,1].map(i=>side(i)+' .duel-pick')
      const correct=picks.map(s=>s+'[data-animal="'+target+'"]')
      const decks=await Promise.all(picks.map(animals))
      for(const deck of decks){
        assert.equal(deck.length,count)
        assert.equal(new Set(deck).size,count)
        assert(deck.includes(target))
      }
      assert.deepEqual(new Set(decks[0]),new Set(decks[1]))
      assert.notEqual(decks[0].indexOf(target),decks[1].indexOf(target))
      const pick=i=>touch?touchButton(correct[i]):page.keyboard.press(['123456789','qweasdzxc'][i][decks[i].indexOf(target)])
      if(n===0){
        await fit(controls)
        await shot('duel')
        await pick(0)
        const wrong=decks[1].find(id=>id!==target)
        await tap(picks[1]+'[data-animal="'+wrong+'"]')
        await score(0,total)
        assert.equal(await el(side(0)).getAttribute('data-found'),'true')
        assert.equal(await el(side(1)).getAttribute('data-found'),'false')
        if(name==='tablet'){
          await rotate(true)
          await fit(controls)
          await rotate(false)
          assert.equal(await el(side(0)).getAttribute('data-found'),'true')
        }
        await tap('#tipBtn')
        await playing('hint11')
        assert.equal(await el('.duel-pick.is-hint').count(),1)
        assert.equal(await el(correct[1]+'.is-hint').count(),1)
        await pick(1)
      }else{
        await playing('animal'+target)
        if(touch)await together(correct)
        else{
          await choose(correct[1])
          await choose(correct[0])
        }
      }
      await score(n+1,total)
      assert.equal(await el('.duel-side[data-found=true]').count(),2)
    }
  }

  async function drums(total){
    const count=level+2, stage='.drums-stage'
    // Count the generated drum sounds independently of the recorded voice.
    let sounds=0
    cdp.on('WebAudio.audioNodeCreated',({node})=>{if(node.nodeType==='Oscillator')sounds++})
    await cdp.send('WebAudio.enable')
    const state=(s,step)=>el(stage+'[data-state='+s+']'+(step==null?'':'[data-step="'+step+'"]')).waitFor()
    const beats=()=>el('.drums-beat[data-drum]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.drum)))
    const hit=i=>touch?tap('.drum-pad[data-drum="'+i+'"]'):page.keyboard.press(String(i+1))
    const controls='.drums-solo,.drums-family,.drums-listen,.drums-beat,.drum-pad'
    async function listen(resume){
      const before=sounds
      await choose('.drums-listen')
      const order=[]
      for(let i=1;i<=count;i++){
        const hit=await page.waitForFunction(step=>{
          const stage=document.querySelector('.drums-stage[data-state=listen]')
          return Number(stage?.dataset.step)===step&&stage.querySelector('.drum-pad.is-lit')?.dataset.drum
        },i)
        order.push(Number(await hit.jsonValue()))
      }
      assert.deepEqual(await beats(),order,'lights and beat markers disagree')
      await state('play',resume)
      assert.equal(sounds-before,voice?count:0,'drum sounds do not match demonstration')
      return order
    }
    await state('ready',0)
    await fit(controls)
    assert.equal(await el('.drums-beat').count(),count)
    const pattern=await listen(0)
    assert.deepEqual(await beats(),level?[]:pattern)
    await tap('#tipBtn')
    await playing('hint9')
    assert.equal(await el('.drum-pad.is-hint').getAttribute('data-drum'),String(pattern[0]))
    await shot('drums')
    for(const pad of pattern)await hit(pad)
    await score(1,total)
    await state('listen')
    // Changing mode must cancel the old demonstration and keep the earned point.
    await tap('.drums-family')
    await state('record',0)
    await playing('family9')
    await hit(2)
    await choose('.drums-listen')
    await state('record',0)
    assert.deepEqual(await beats(),[],'old recording survived reset')
    for(let n=1;n<total;n++){
      await state('record',0)
      await score(n,total)
      const order=[n,(n+1)%3,(n+1)%3,0].slice(0,count)
      for(const pad of order)await hit(pad)
      await state('pass',count)
      assert.deepEqual(await beats(),order)
      if(n===1)await shot('drums-family')
      await state('play',0)
      assert.deepEqual(await beats(),level?[]:order)
      await hit(order[0])
      await state('play',1)
      if(n===1){
        await hit((order[1]+1)%3)
        await score(n,total)
        await state('play',1)
        assert.equal(await el('.drum-pad.is-hint').getAttribute('data-drum'),String(order[1]))
        assert.deepEqual(await listen(1),order,'replay changed the recording')
      }
      for(const pad of order.slice(1))await hit(pad)
      await score(n+1,total)
    }
    await cdp.send('WebAudio.disable')
  }

  async function act(total){
    const stage='.act-stage', secret='.act-secret', options='.act-choice'
    const phase=s=>el(stage+'[data-phase='+s+']').waitFor()
    const actor=()=>el(stage).getAttribute('data-actor')
    const animal=async()=>Number(await el(secret).getAttribute('data-animal'))
    const swap=role=>role==='kid'?'adult':'kid'
    async function hidden(){
      await phase('cover')
      assert.equal(await el('#board [data-animal],.act-secret,.act-choice').count(),0,'answer on cover')
      const copy=await el('#board,#gamePrompt').evaluateAll(nodes=>nodes.map(n=>n.outerHTML).join(''))
      assert.doesNotMatch(copy,/熊猫|狐狸|兔子|小鸡|大象|狮子|小猪|青蛙|小熊|长颈鹿|奶牛|小猫/,'animal on cover')
      await fit('.act-swap,.act-reveal')
    }
    const used=new Set()
    let expected
    for(let n=0;n<total;n++){
      await hidden()
      if(n===0){
        const first=await actor()
        assert(['kid','adult'].includes(first))
        expected=swap(first)
        await tap('.act-swap')
        await hidden()
        await playing('adult10')
        await tap('#tipBtn')
        await playing('adult10')
        await shot('act-cover')
      }
      assert.equal(await actor(),expected,'roles did not alternate')
      if(n===0 && touch){
        const {x,y}=await center('.act-reveal')
        await page.touchscreen.tap(x,y)
        await page.touchscreen.tap(x,y)
        assert.equal(await el(stage).getAttribute('data-phase'),'secret','double tap skipped the card')
      }else await choose('.act-reveal')
      await phase('secret')
      await playing('secret10')
      await fit('.act-secret,.act-change,.act-hide')
      if(n===0){
        const before=await animal()
        await tap('.act-change')
        assert.notEqual(await animal(),before,'换题 kept the same animal')
        await shot('act-secret')
        if(name==='tablet'||name==='pad'||name==='desktop'){
          const current=await animal()
          if(touch)await rotate(true)
          else await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
          await hidden()
          await playing('')
          if(touch)await rotate(false)
          await choose('.act-reveal')
          await phase('secret')
          assert.equal(await animal(),current,'concealing the card changed the secret')
        }
      }
      const answer=await animal()
      assert(answer>=0&&answer<12)
      assert(!used.has(answer),'answer repeated')
      used.add(answer)
      await el('.act-hide:enabled').waitFor()
      await choose('.act-hide')
      await phase('guess')
      await playing('guess10')
      assert.equal(await el(secret).count(),0,'secret left mounted')
      const choices=await animals(options)
      assert.equal(choices.length,2+2*level)
      assert.equal(new Set(choices).size,choices.length)
      assert(choices.includes(answer),'correct answer missing')
      await fit(options)
      const pick=id=>options+'[data-animal="'+id+'"]'
      if(n===0){
        await tap('#tipBtn')
        await playing('hint10')
        assert.equal(await el('.act-choice.is-hint,.act-choice.is-correct,[aria-pressed=true].act-choice').count(),0,'hint gave away the answer')
        await shot('act-guess')
      }
      if(n===1){
        await tap(pick(choices.find(id=>id!==answer)))
        await phase('guess')
        await playing('again10')
        await score(n,total)
        assert.equal(await actor(),expected)
        assert.deepEqual(await animals(options),choices,'wrong guess changed the question')
      }
      await el(pick(answer)+':enabled').waitFor()
      await choose(pick(answer))
      await phase('correct')
      await score(n+1,total)
      expected=swap(expected)
    }
  }

  try{
    await page.goto(url.href)
    await page.waitForFunction(()=>document.getElementById('board')!==null)
    const baseline=await listeners()
    if(!voice)await tap('#sound')
    for(const [key,id,title,selector] of games){
      const total=id===9?3:level+3
      await tap('.land[aria-label="'+(id===9?'创意小屋':'亲子广场')+'"]')
      await el(card(id)+' .ready-game').waitFor()
      await tap(card(id))
      await playing('card'+id)
      await tap(tier(level))
      await tap('#startGame')
      await el('#play[open][data-game="'+id+'"] '+selector).waitFor()
      assert.equal(await el('#gameTitle').textContent(),title)
      await playing('intro'+id)
      await fit('#leaveGame,#gameTitle,#score,#gameSound,#tipBtn,#againBtn,#gamePrompt')
      if(voice){
        await tap('#gameSound')
        await playing('')
        await tap('#gameSound')
        await playing('sound')
      }
      await tap('#againBtn')
      await score(0,total)
      await ({drums,act,duel})[key](total)
      await el('#victory').waitFor()
      await playing('win'+id,...(level?['bravo']:[]))
      await score(total,total)
      await fit('#replayBtn,#nextBtn,#homeBtn')
      if(name==='tablet')await shot(key+'-victory')
      if(level===2)await tap('#nextBtn')
      else{
        await tap(level?'#nextBtn':'#replayBtn')
        await score(0,total+(level&&id!==9?1:0))
        assert.equal(await el('#play').getAttribute('data-level'),String(level?level+1:level))
        await tap('#leaveGame')
        await el(tier(level)+' .star').waitFor()
        await tap('#close')
      }
      await playing('')
      assert.equal(await el('#board > *').count(),0,'board still active')
      assert.deepEqual(await listeners(),baseline,'global listeners leaked after '+key)
      assert.deepEqual(errors,[])
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),String(games.length))
    await tap('#stars')
    for(const [,id] of games){
      await tap(card(id))
      assert.equal(await el(tier(level)+' .star').count(),1,'missing badge '+id)
      assert.equal(await el('#sheet [data-level] .star').count(),1,'unexpected badge '+id)
      await tap('#back')
    }
    await tap('#close')
    assert.deepEqual(errors,[])
    console.log(name,width+'x'+height,'level',level,voice?'sound':'muted','passed offline',games.map(g=>g[0]).join(', '))
  }catch(e){
    console.error(name,errors,await el('#gameTitle,#score,#gamePrompt').allTextContents().catch(()=>[]))
    await shot('failed').catch(()=>{})
    throw e
  }finally{await page.close()}
}

const browser=await chromium.launch({channel:env.CHANNEL||'chrome',headless:true})
try{
  for(const size of sizes)await run(browser,size)
}finally{await browser.close()}
