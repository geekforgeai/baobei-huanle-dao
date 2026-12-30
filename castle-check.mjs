// Run after node bundle.mjs. SOURCE=1 uses index.html during development.
// Optional filters: CHANNEL=msedge, CASES=tablet,portrait, GAMES=fruit,maze, SHOTS=0.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const output = new URL('./.review/',import.meta.url)
const url = new URL(process.env.SOURCE?'index.html':'宝贝欢乐岛.html',import.meta.url)
const cases = [
  ['desktop',1280,720,0], ['tablet',1024,768,2], ['pad',768,1024,1],
  ['portrait',390,844,1], ['landscape',844,390,2], ['mini',320,568,2], ['short',568,320,0]
].filter(([name])=>!process.env.CASES||process.env.CASES.split(',').includes(name))
const games = [
  ['fruit',2,'水果小超市'], ['puzzle',3,'快乐拼图'], ['maze',4,'小兔走迷宫']
].filter(([key])=>!process.env.GAMES||process.env.GAMES.split(',').includes(key))
assert(cases.length && games.length,'No matching CASES or GAMES')
await mkdir(output,{recursive:true})

// Independently solve the displayed maze, including every carrot along the route.
async function readMaze(page){
  const {start,goal,cols,rows,links,carrots}=await page.locator('.maze-field').evaluate(field=>{
    const cells=[...field.querySelectorAll('.maze-cell')]
    return {start:+field.dataset.current,goal:+field.dataset.goal,cols:+field.dataset.cols,rows:+field.dataset.rows,
      links:Object.fromEntries(cells.map(cell=>[cell.dataset.cell,cell.dataset.links.trim().split(/\s+/).map(Number)])),
      carrots:cells.filter(c=>c.classList.contains('has-carrot')).map(c=>+c.dataset.cell)}
  })
  assert.equal(Object.keys(links).length,rows*cols)
  const queue=[start],parent=new Map([[start,null]])
  for(const cell of queue){
    for(const next of links[cell]){
      const distance=Math.abs(cell%cols-next%cols)+Math.abs(Math.floor(cell/cols)-Math.floor(next/cols))
      assert.equal(distance,1,'maze has a non-adjacent move')
      assert(links[next]?.includes(cell),'maze has a one-way move')
      if(!parent.has(next)){queue.push(next);parent.set(next,cell)}
    }
  }
  assert(parent.has(goal),'maze goal is unreachable')
  const path=[]
  for(let i=goal;i!==null;i=parent.get(i))path.unshift(i)
  assert(carrots.every(c=>path.includes(c)),'carrot off the path')
  return {path,cols,rows,links,carrots}
}

async function test(browser,[name,width,height,level]){
  const touch=name!=='desktop'
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true})
  const cdp=touch?await page.context().newCDPSession(page):null
  const errors=[]
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,150))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request '+r.url().slice(0,100))})
  const el=selector=>page.locator(selector)
  const tap=selector=>touch?el(selector).tap():el(selector).click()
  const pick=id=>'#sheet [data-card="'+id+'"]'
  const tier=n=>'#sheet [data-level="'+n+'"]'
  const score=async (n,total)=>{
    await page.waitForFunction(expected=>document.getElementById('score').textContent.replace(/\s/g,'')===expected,n+'/'+total)
  }
  const fit=async selector=>{
    const clipped=await el(selector).evaluateAll(nodes=>nodes.filter(n=>{
      const r=n.getBoundingClientRect()
      return !r.width||!r.height||r.x < -1||r.y < -1||r.right>innerWidth+1||r.bottom>innerHeight+1
    }).map(n=>n.id||n.className))
    assert.deepEqual(clipped,[],name+' clipped controls')
  }
  const shot=async label=>{
    if(process.env.SHOTS==='0')return
    await page.screenshot({path:fileURLToPath(new URL('castle-'+name+'-'+label+'.png',output))})
  }
  const center=async selector=>{
    const b=await el(selector).boundingBox()
    assert(b,selector+' missing')
    return {x:b.x+b.width/2,y:b.y+b.height/2}
  }
  // A browser touch sequence exercises pointer capture and scrolling, unlike dragTo on its own.
  async function drag(from,to){
    const start=await center(from),end=await center(to)
    if(!touch){
      await page.mouse.move(start.x,start.y)
      await page.mouse.down()
      await page.mouse.move(end.x,end.y,{steps:8})
      await page.mouse.up()
      return
    }
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',start)
    if(name==='tablet'&&from.startsWith('.maze-cell')){
      // Losing a second contact must leave the finger guiding the rabbit alone.
      await el(from).evaluate(button=>button.dispatchEvent(new PointerEvent('pointercancel',
        {bubbles:true,pointerType:'touch',pointerId:9987,isPrimary:false})))
    }
    for(let i=1;i<=8;i++)await send('touchMove',{x:start.x+(end.x-start.x)*i/8,y:start.y+(end.y-start.y)*i/8})
    // Hold briefly before lifting. Chromium otherwise treats this synthetic gesture
    // as a high-velocity fling and suppresses the next tap's click event.
    await page.waitForTimeout(120)
    await send('touchEnd')
  }

  // Leave a touch active at the future portrait position of its target. A
  // rotation should not count as a drop or send an old swipe to the new board.
  async function rotateDuringDrag(from,to,moving){
    const rotate=async portrait=>{
      await page.setViewportSize(portrait?{width:height,height:width}:{width,height})
      await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
    }
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await rotate(true)
    const target=await center(to)
    await rotate(false)
    const start=await center(from)
    await send('touchStart',start)
    if(moving){
      await send('touchMove',target)
      await el(moving).waitFor()
    }
    await rotate(true)
    if(moving)assert.equal(await el(moving).count(),0,'drag survived rotation')
    else await send('touchMove',target)
    await send('touchEnd')
    await rotate(false)
  }

  async function fruit(total){
    const shop=el('.fruit-shop')
    assert.equal(await shop.getAttribute('data-orders'),String(total))
    assert.equal(await el('.fruit-pick').count(),level+3)
    await fit('.fruit-pick,.fruit-basket,.fruit-ticket')
    let last
    for(let order=0;order<total;order++){
      await el('.fruit-shop[data-order="'+order+'"]').waitFor()
      const {want,remaining}=await shop.evaluate(s=>({...s.dataset}))
      const right='.fruit-pick[data-fruit="'+want+'"]'
      assert.notEqual(want,last)
      last=want
      assert(+remaining>=level+1 && +remaining<=[2,4,5][level])
      assert.equal(await el('.fruit-slots i').count(),+remaining)
      const prompt=await el('#gamePrompt').textContent()
      assert(prompt.includes(await el(right).getAttribute('aria-label')))
      if(order===0){
        if(name==='tablet'){
          await rotateDuringDrag(right,'.fruit-basket','.fruit-ghost')
          assert.equal(await shop.getAttribute('data-remaining'),remaining,'unexpected fruit on rotation')
        }
        const other='.fruit-pick:not([data-fruit="'+want+'"]) >> nth=0'
        await drag(right,other)
        assert.equal(await shop.getAttribute('data-remaining'),remaining)
        await tap(other)
        assert.equal(await shop.getAttribute('data-remaining'),remaining)
        await score(0,total)
        await tap('.fruit-ticket')
        assert.equal(await el('#gamePrompt').textContent(),prompt)
        await tap('#tipBtn')
        await el(right+'.is-hint').waitFor()
        await shot('fruit')
      }
      for(let left=+remaining;left>0;left--){
        if(!order&&left===+remaining)await drag(right,'.fruit-basket')
        else if(!touch&&order===1&&left===+remaining)await el(right).press('Enter')
        else await tap(right)
        if(left>1){
          await el('.fruit-shop[data-remaining="'+(left-1)+'"]').waitFor()
          await score(order,total)
        }
      }
      await score(order+1,total)
    }
  }

  async function puzzle(total){
    const piece=i=>'.puzzle-piece[data-piece="'+i+'"]'
    const slot=i=>'.puzzle-slot[data-slot="'+i+'"]'
    assert.equal(await el('.puzzle-piece').count(),total)
    assert.equal(await el('.puzzle-slot').count(),total)
    await fit('.puzzle-piece,.puzzle-slot')
    if(name==='tablet'){
      await rotateDuringDrag(piece(0),slot(0),'.puzzle-piece.is-moving')
      assert.equal(await el(piece(0)).getAttribute('aria-pressed'),'true','rotation lost selection')
      assert.equal(await el(piece(0)).isEnabled(),true,'rotation placed the piece')
      await score(0,total)
    }
    await tap(piece(0))
    await tap(slot(1))
    await score(0,total)
    await tap('#tipBtn')
    const hint=await el('.puzzle-piece.is-hint').getAttribute('data-piece')
    await el(slot(hint)+'.is-hint').waitFor()
    await tap(slot(hint))
    await score(1,total)
    await tap('#againBtn')
    await score(0,total)
    await drag(piece(0),slot(0))
    await score(1,total)
    await shot('puzzle')
    for(let i=1;i<total;i++){
      if(!touch&&i===1){
        await el(piece(i)).press('Enter')
        await el(slot(i)).press('Space')
      }else{
        await tap(piece(i))
        assert.equal(await el(piece(i)).getAttribute('aria-pressed'),'true')
        await tap(slot(i))
      }
      await score(i+1,total)
    }
  }

  async function maze(total){
    const {path,cols,rows,links,carrots}=await readMaze(page)
    assert.equal(carrots.length,total)
    const cell=i=>'.maze-cell[data-cell="'+i+'"]'
    const start=path[0]
    const blocked=[start-1,start+1,start-cols,start+cols].find(n=>
      n>=0 && n<rows*cols && (Math.abs(n-start)===cols||Math.floor(n/cols)===Math.floor(start/cols)) && !links[start].includes(n))
    await fit('.maze-field,.maze-cell')
    if(name==='tablet'){
      await rotateDuringDrag(cell(start),cell(path[1]))
      assert.equal(await el('.maze-field').getAttribute('data-current'),String(start),'swipe survived rotation')
    }
    if(blocked!==undefined){
      await tap(cell(blocked))
      assert.equal(await el('.maze-field').getAttribute('data-current'),String(start))
    }
    await tap('#tipBtn')
    await el(cell(path[1])+'.is-hint').waitFor()
    await shot('maze')
    let collected=0
    for(let i=1;i<path.length;i++){
      if(i===1)await drag(cell(start),cell(path[1]))
      else if(i===2&&!touch){
        const keys={1:'ArrowRight','-1':'ArrowLeft',[cols]:'ArrowDown',[-cols]:'ArrowUp'}
        await page.keyboard.press(keys[path[i]-path[i-1]])
      }else await tap(cell(path[i]))
      await el('.maze-field[data-current="'+path[i]+'"]').waitFor()
      if(carrots.includes(path[i]))await score(++collected,total)
    }
    assert.equal(collected,total)
  }

  try{
    await page.goto(url.href)
    if(name==='mini'||name==='landscape')await tap('#sound')
    for(const [key,id,title] of games){
      const total=id===3?[4,6,9][level]:level+2
      await tap('.land[aria-label="智慧城堡"]')
      await el(pick(id)+' .ready-game').waitFor()
      await tap(pick(id))
      if(await el('#repeat').isVisible())await tap('#repeat')
      await tap(tier(level))
      await fit('#sheet [data-level],#startGame')
      await tap('#startGame')
      await el('#play[open][data-game="'+id+'"][data-level="'+level+'"]').waitFor()
      assert.equal(await el('#gameTitle').textContent(),title)
      await score(0,total)
      await fit('#leaveGame,#gameTitle,#score,#againBtn,#tipBtn,#gameSound,#gamePrompt')
      await ({fruit,puzzle,maze})[key](total)
      await el('#victory').waitFor()
      if(await el('#gameSound').getAttribute('aria-pressed')==='true'){
        await page.waitForFunction(()=>{
          const id=document.querySelector('#play').dataset.game
          const allowed=document.querySelector('#play').dataset.level==='0'?['win'+id]:['win'+id,'bravo','wow']
          return allowed.includes(document.querySelector('#islandVoice').dataset.playing)
        })
      }
      await score(total,total)
      await fit('#replayBtn,#nextBtn,#homeBtn')
      if(name==='tablet')await shot(key+'-victory')
      if(level===2)await tap('#nextBtn')
      else{
        if(level===0){
          await tap('#replayBtn')
          await score(0,total)
        }else{
          await tap('#nextBtn')
          await el('#play[data-level="2"]').waitFor()
        }
        await tap('#leaveGame')
        await el(tier(level)+' .star').waitFor()
        await tap('#close')
      }
      assert(!await el('#play').isVisible())
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),String(games.length))
    await tap('#stars')
    for(const [,id] of games){
      await tap(pick(id))
      assert.equal(await el(tier(level)+' .star').count(),1,'saved badge for '+id)
      assert.equal(await el('#sheet [data-level] .star').count(),1,'only the completed level earns a star')
      await tap('#back')
    }
    await tap('#close')
    assert.deepEqual(errors,[])
    console.log(name,'level',level,'passed offline',games.map(g=>g[0]).join(', '))
  }catch(err){
    console.error(name,errors,await el('#gameTitle,#score,#gamePrompt').allTextContents().catch(()=>[]))
    await shot('failure').catch(()=>{})
    throw err
  }finally{await page.close()}
}

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try{
  for(const item of cases)await test(browser,item)
}finally{await browser.close()}
