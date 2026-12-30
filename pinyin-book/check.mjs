// Exercise the actual standalone handoff file. Set CHANNEL=webkit for WebKit.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL||'chrome'
const url=new URL('../传到iPad/魔法拼音书-6.6.4.2-九音试玩版.html',import.meta.url)
const lessons={a:2,b:2,sh:3,ai:4,o:1,e:1,i:2,u:2,v:4}
const landscape={width:1024,height:768},portrait={width:768,height:1024}
const browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,offline:true,viewport:landscape})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{
    if(!r.url().startsWith('data:')&&!r.url().startsWith('blob:')&&r.url()!==url.href)
      errors.push('Unexpected resource '+r.url().slice(0,130))
  })
  page.setDefaultTimeout(6500)
  const el=s=>page.locator(s)
  const tap=s=>el(s).tap()
  const unit=id=>'[data-unit="'+id+'"]'
  const tab=id=>'[data-tab="'+id+'"]'
  const pad='#write .pad'
  const stroke=pad+' svg path[data-stroke]'
  const asking='#play .choices[data-phase="asking"]'
  const score=n=>page.waitForFunction(expected=>document.querySelector('#count')?.textContent.trim()===String(expected),n)
  async function rotate(size){
    await page.setViewportSize(size)
    await page.waitForFunction(s=>innerWidth===s.width&&innerHeight===s.height,size)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  }
  async function fits(selector){
    const clipped=await el(selector).evaluateAll(items=>items.filter(node=>{
      const r=node.getBoundingClientRect()
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
      return !r.width||!r.height||r.left< -1||r.top< -1||r.right>innerWidth+1||
        r.bottom>innerHeight+1||!node.contains(hit)
    }).map(node=>node.outerHTML.slice(0,90)))
    assert.deepEqual(clipped,[],selector+' clipped or obstructed')
  }
  // Recalculate the screen coordinates after resizing. A dot needs a tap.
  const points=i=>el(stroke).nth(i).evaluate(path=>{
    const length=path.getTotalLength(),steps=length<1?0:Math.ceil(length/9)
    const transform=path.getScreenCTM()
    return Array.from({length:steps+1},(_,j)=>{
      const p=path.getPointAtLength(length*j/(steps||1)).matrixTransform(transform)
      return [p.x,p.y]
    })
  })
  // Chromium exposes native continuous touch injection. WebKit uses mouse
  // strokes on the same pointer handlers, with touchscreen taps elsewhere.
  const touch=channel==='webkit'?null:await page.context().newCDPSession(page)
  async function draw(line){
    if(line.length===1)return page.touchscreen.tap(...line[0])
    if(touch){
      for(const [i,[x,y]] of line.entries()){
        await touch.send('Input.dispatchTouchEvent',{
          type:i?'touchMove':'touchStart',touchPoints:[{x,y,id:1}]
        })
      }
      return touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    await page.mouse.move(...line[0])
    await page.mouse.down()
    for(const p of line.slice(1))await page.mouse.move(...p)
    await page.mouse.up()
  }
  await page.goto(url.href,{timeout:20000})
  await el(unit('a')).waitFor()
  await score(0)
  assert.equal(await el('#catalog .tile').count(),63)
  assert.equal(await el('#catalog .tile.pending').count(),54)
  assert.deepEqual(await el('#catalog .unit[data-unit]').evaluateAll(nodes=>nodes.map(el=>el.dataset.unit).sort()),Object.keys(lessons).sort())
  await fits('#catalog .unit,#resume')
  await tap('#sound')
  await tap('#resume')
  await el('#read').waitFor()
  await tap('#back')
  await score(0)
  let earned=0
  for(const [id,n] of Object.entries(lessons)){
    await tap(unit(id))
    await el('#read').waitFor()
    await fits('#listen,#join,.visual-word,.gem,.hero,.cue')
    if(id!=='b'){
      assert.ok(await el('.visual-word').evaluate(node=>{
        const example=node.querySelector('.example').getBoundingClientRect()
        const tile=node.querySelector('.tian').getBoundingClientRect()
        return example.width>0&&example.right<tile.left
      }),id+' example overlaps character')
    }
    await tap('#listen')
    await tap('#join')
    await score(++earned)

    await tap(tab('write'))
    await el(pad).waitFor()
    assert.equal(await el(stroke).count(),n)
    if(id==='a'){
      await tap('#writeDemo')
      await el(pad+'[data-demo="true"]').waitFor()
      await el(pad+'[data-demo="false"]').waitFor()
      await score(earned)
    }
    const first=await points(0)
    const mid=Math.floor(first.length/2)
    // A circle ends at its start. A single tap there must not complete it.
    if(id==='o'){
      assert.ok(Math.hypot(first[0][0]-first.at(-1)[0],first[0][1]-first.at(-1)[1])<1)
      await page.touchscreen.tap(...first[0])
      await score(earned)
    }
    await page.touchscreen.tap(...first[id==='o'?mid:first.length-1])
    assert.equal(await el(pad).getAttribute('data-progress'),'0')
    await draw(first.slice(0,mid+1))
    assert.ok(Number(await el(pad).getAttribute('data-progress'))>0)
    if(id==='ai'||id==='o')await rotate(portrait)
    await draw((await points(0)).slice(mid))
    for(let i=1;i<n;i++){
      assert.equal(await el(pad).getAttribute('data-stroke'),String(i))
      const next=await points(i)
      if(id==='v'&&i>=2){
        const [left]=await points(2),[right]=await points(3)
        await page.touchscreen.tap(...(i===2?right:left))
        await page.touchscreen.tap((left[0]+right[0])/2,left[1])
        assert.equal(await el(pad).getAttribute('data-stroke'),String(i),'ü needs two distinct dots in order')
      }
      if(id==='i'||(id==='v'&&i>=2)){
        assert.equal(next.length,1,'a single tap should be enough for each dot')
        await score(earned)
      }
      await draw(next)
    }
    await el(pad+'[data-done="true"]').waitFor()
    await score(++earned)
    await tap('#writeReset')
    assert.equal(await el(pad).getAttribute('data-stroke'),'0')
    if(id==='b'||id==='i'){
      const lines=[await points(0),await points(1)]
      await tap('#writeMode')
      assert.ok(await el('#writeFinish').isDisabled())
      await draw(lines[0])
      await tap('#writeUndo')
      assert.ok(await el('#writeFinish').isDisabled())
      await draw(lines[0])
      await draw(lines[1])
      await tap('#writeFinish')
      await el(pad+'[data-mode="free"][data-done="true"]').waitFor()
      await score(earned)
    }

    await tap(tab('play'))
    const target='[data-sound="'+id+'"]'
    let previous=-1
    for(let round=0;round<3;round++){
      await el(asking).waitFor()
      const options=el(asking+' button[data-sound]')
      const keys=await options.evaluateAll(nodes=>nodes.map(node=>node.dataset.sound))
      assert.equal(keys.length,4)
      assert.equal(new Set(keys).size,4)
      assert.ok(keys.includes(id))
      assert.notEqual(keys.indexOf(id),previous)
      previous=keys.indexOf(id)
      await fits(asking+' button[data-sound]')
      if(!round){
        await el(asking+' button[data-sound]:not('+target+')').first().tap()
        assert.equal(await el('#play .pips').getAttribute('data-count'),'0')
        await score(earned)
        if(id==='ai'||id==='o')await rotate(landscape)
      }
      await tap(asking+' button'+target)
      await el('#play .pips[data-count="'+(round+1)+'"]').waitFor()
    }
    await tap('#play [data-replay]')
    await el(asking).waitFor()
    assert.equal(await el('#play .pips').getAttribute('data-count'),'0')
    await score(++earned)
    await tap('#back')
    await el(unit(id)).waitFor()
    if(id==='o'){
      assert.equal(await el('#catalog .selected').getAttribute('data-unit'),'e')
      await tap('#resume')
      assert.equal(await el('#read .hero').getAttribute('aria-label'),'听 e 的发音')
      await tap('#back')
    }
    console.log(channel,id,'read, trace, retry and replay OK, stars',earned)
  }
  await page.reload({timeout:20000})
  assert.equal(earned,27)
  await score(earned)
  await tap('#stars')
  assert.equal(await el('[data-review]').count(),9)
  await fits('[data-review]')
  await tap('[data-review=v]')
  await el('#read').waitFor()
  assert.ok((await el('.hero').getAttribute('aria-label')).includes('ü'))
  await tap('#back')
  await score(earned)
  assert.deepEqual(errors,[])
  console.log(channel,'offline file, rotation, review and 27 saved stars OK')
}finally{
  await browser.close()
}
