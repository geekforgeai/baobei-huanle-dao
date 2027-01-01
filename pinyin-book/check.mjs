// Exercise the actual standalone handoff file. Set CHANNEL=webkit for WebKit.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL||'chrome'
const url=new URL('../传到iPad/魔法拼音书-6.6.4.4-三十八音试玩版.html',import.meta.url)
const newLessons={ei:3,ui:4,ao:3,ou:3,iu:4,ie:3,ve:5,er:3}
const lessons={
  a:2,b:2,sh:3,ai:4,o:1,e:1,i:2,u:2,v:4,
  p:2,m:3,f:2,d:2,t:2,n:2,l:1,g:2,k:2,h:2,j:2,q:2,x:2,zh:3,ch:3,r:2,z:1,c:1,s:1,y:2,w:2,
  ...newLessons
}
const dots={i:[1],j:[1],v:[2,3],ai:[3],ei:[2],ui:[3],iu:[1],ie:[1],ve:[2,3]}
const ids=Object.keys(lessons)
const selected=process.env.ONLY_UNITS?process.env.ONLY_UNITS.split(',').map(id=>id.trim()):ids
assert.equal(ids.length,38)
assert.equal(new Set(selected).size,selected.length,'Duplicate lesson in ONLY_UNITS')
for(const id of selected)assert.ok(Object.hasOwn(lessons,id),'Unknown lesson in ONLY_UNITS: '+id)
const landscape={width:1024,height:768},portrait={width:768,height:1024}
const browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,offline:true,viewport:landscape})
  // Some older tablet WebViews lack this helper. Exercise the fallback with real lessons.
  if(process.env.NO_HAS_OWN)await page.addInitScript(()=>{Object.hasOwn=undefined})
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
    const paper=path.ownerSVGElement
    const box=paper.getBoundingClientRect(),view=paper.viewBox.baseVal
    return Array.from({length:steps+1},(_,j)=>{
      const p=path.getPointAtLength(length*j/(steps||1))
      return [box.left+box.width*p.x/view.width,box.top+box.height*p.y/view.height]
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
  assert.equal(await el('#catalog .tile.pending').count(),25)
  assert.deepEqual(await el('#catalog .unit[data-unit]').evaluateAll(nodes=>nodes.map(el=>el.dataset.unit).sort()),[...ids].sort())
  assert.equal(await el(unit('g')+' .letter').textContent(),'ɡ')
  assert.equal(await el(unit('ao')+' .letter').textContent(),'ɑo')
  assert.equal(await el(unit('ve')+' .letter').textContent(),'üe')
  assert.equal(await el('#catalog .selected').getAttribute('data-unit'),'ei')
  assert.match(await el('#stars').getAttribute('aria-label'),/114/)
  await fits('#catalog .unit,#resume')
  await tap('#sound')
  await tap('#resume')
  await el('#read').waitFor()
  assert.equal(await el('#read .hero').getAttribute('aria-label'),'听 ei 的发音')
  await tap('#back')
  await score(0)
  let earned=0
  for(const id of selected){
    const n=lessons[id]
    const rotateDuringTrace=['ai','o','ou','ve'].includes(id)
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
    assert.equal(await el(stroke).count(),n,id+' stroke count')
    assert.equal(await el('#write [data-example]').count(),n,id+' stroke examples')
    await fits('#write [data-example],#writeDemo,#writeMode')
    if(id==='a'){
      await tap('#writeDemo')
      await el(pad+'[data-demo="true"]').waitFor()
      await el(pad+'[data-demo="false"]').waitFor()
      await score(earned)
    }
    if(id==='ve'){
      await tap('#write [data-example="4"]')
      await el('#write [data-example="4"].showing').waitFor()
      await el(pad+'[data-demo="false"]').waitFor()
      assert.equal(await el(pad).getAttribute('data-stroke'),'0')
      await score(earned)
    }
    const first=await points(0)
    const mid=Math.floor(first.length/2)
    // A circle ends at its start. A single tap there must not complete it.
    const startsWithCircle=id==='o'||id==='ou'
    if(startsWithCircle){
      assert.ok(Math.hypot(first[0][0]-first.at(-1)[0],first[0][1]-first.at(-1)[1])<1)
      await page.touchscreen.tap(...first[0])
      await score(earned)
    }
    await page.touchscreen.tap(...first[startsWithCircle?mid:first.length-1])
    assert.equal(await el(pad).getAttribute('data-progress'),'0')
    await draw(first.slice(0,mid+1))
    assert.ok(Number(await el(pad).getAttribute('data-progress'))>0)
    if(rotateDuringTrace)await rotate(portrait)
    await draw((await points(0)).slice(mid))
    for(let i=1;i<n;i++){
      assert.equal(await el(pad).getAttribute('data-stroke'),String(i))
      const next=await points(i)
      const dot=dots[id]?.includes(i)??false
      if((id==='v'||id==='ve')&&dot){
        const [left]=await points(2),[right]=await points(3)
        await page.touchscreen.tap(...(i===2?right:left))
        await page.touchscreen.tap((left[0]+right[0])/2,left[1])
        assert.equal(await el(pad).getAttribute('data-stroke'),String(i),'ü needs two distinct dots in order')
      }
      assert.equal(next.length===1,dot,id+' dot or line at stroke '+(i+1))
      if(dot)await score(earned)
      await draw(next)
    }
    await el(pad+'[data-done="true"]').waitFor()
    assert.equal(await el(pad+' .traceLines path').evaluateAll(paths=>
      new Set(paths.map(p=>p.dataset.index)).size),n,id+' keeps ink for every stroke')
    await score(++earned)
    await tap('#writeReset')
    assert.equal(await el(pad).getAttribute('data-stroke'),'0')
    assert.equal(await el(pad+' .traceLines path').count(),0)
    if(['b','i','m','iu','ve'].includes(id)){
      const lines=await Promise.all(Array.from({length:n},(_,index)=>points(index)))
      await tap('#writeMode')
      assert.ok(await el('#writeFinish').isDisabled())
      await draw(lines[0])
      await tap('#writeUndo')
      assert.ok(await el('#writeFinish').isDisabled())
      for(const line of lines){
        assert.ok(await el('#writeFinish').isDisabled(),id+' needs all strokes')
        await draw(line)
      }
      assert.ok(await el('#writeFinish').isEnabled(),id+' can finish after all strokes')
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
      if(Object.hasOwn(newLessons,id)){
        const glyph=await el(asking+' button'+target).getAttribute('aria-label')
        assert.equal(glyph,id==='ve'?'üe':id==='ao'?'ɑo':id)
      }
      if(id==='y')assert.ok(!keys.includes('i'))
      if(id==='w')assert.ok(!keys.includes('u'))
      assert.notEqual(keys.indexOf(id),previous)
      previous=keys.indexOf(id)
      await fits(asking+' button[data-sound]')
      if(!round){
        await el(asking+' button[data-sound]:not('+target+')').first().tap()
        assert.equal(await el('#play .pips').getAttribute('data-count'),'0')
        await score(earned)
        if(rotateDuringTrace)await rotate(landscape)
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
    assert.equal(await el(unit(id)+' .rating .on').count(),3,id+' catalog stars')
    if(id==='o'&&await el(unit('e')+' .rating .on').count()===0){
      assert.equal(await el('#catalog .selected').getAttribute('data-unit'),'e')
      await tap('#resume')
      assert.equal(await el('#read .hero').getAttribute('aria-label'),'听 e 的发音')
      await tap('#back')
    }
    console.log(channel,id,'read, trace, retry and replay OK, stars',earned)
  }
  await page.reload({timeout:20000})
  assert.equal(earned,3*selected.length)
  await score(earned)
  assert.equal(await el('#catalog .unit .rating .on').count(),earned)
  const current=await el('#catalog .selected').getAttribute('data-unit')
  await tap('#stars')
  const reviews='[data-review]:visible'
  const reviewIds=()=>el(reviews).evaluateAll(nodes=>nodes.map(node=>node.dataset.review))
  assert.ok((await reviewIds()).includes(current),'Review must open on the selected lesson')
  // Check every page, including the final partial page, from any starting page.
  const seen=new Set()
  const groupSizes=[]
  let direction='#reviewNext'
  for(let step=0;step<ids.length*2;step++){
    const group=await reviewIds()
    groupSizes.push(group.length)
    assert.ok(group.length>0&&group.length<=12,'Review page size')
    assert.equal(new Set(group).size,group.length)
    await fits(reviews)
    for(const id of group)seen.add(id)
    if(seen.size===ids.length)break
    if(!await el(direction).isVisible()||await el(direction).isDisabled())direction='#reviewPrev'
    await tap(direction)
    assert.notDeepEqual(await reviewIds(),group,'Review page should change')
  }
  assert.deepEqual([...seen].sort(),[...ids].sort())
  assert.deepEqual(groupSizes.sort((a,b)=>a-b),[7,8,11,12])
  // Exercise the reverse navigation too if pagination wraps.
  if(direction==='#reviewNext'&&await el('#reviewPrev').isEnabled()&&await el('#reviewPrev').isVisible()){
    const group=await reviewIds()
    await tap('#reviewPrev')
    assert.notDeepEqual(await reviewIds(),group)
  }
  const review=(await reviewIds()).at(-1)
  const expectedGlyph=await el(unit(review)+' .letter').textContent()
  await tap('[data-review="'+review+'"]:visible')
  await el('#read').waitFor()
  assert.ok((await el('.hero').getAttribute('aria-label')).includes(expectedGlyph))
  await tap('#back')
  await score(earned)
  // Simulate a completed 6.6.4.3 save in this disposable browser context.
  // The first new lesson should be ready without losing any old stars.
  const previous=ids.filter(id=>!Object.hasOwn(newLessons,id))
  await page.evaluate(letters=>{
    const stars=letters.flatMap(id=>['read','write','play'].map(mode=>id+'-'+mode))
    localStorage.setItem('happy-island.pinyin-book.v1',JSON.stringify({stars,current:'w',sound:false}))
  },previous)
  await page.reload({timeout:20000})
  await score(90)
  assert.equal(await el('#catalog .unit .rating .on').count(),90)
  assert.equal(await el('#catalog .selected').getAttribute('data-unit'),'ei')
  await tap('#resume')
  await tap('#listen')
  await tap('#join')
  await score(91)
  await tap('#back')
  await tap('#resume')
  await el('#write .pad').waitFor()
  assert.deepEqual(errors,[])
  console.log(channel,'offline file, rotation, paged review,',earned,'saved stars and 90→91 upgrade OK')
}finally{
  await browser.close()
}
