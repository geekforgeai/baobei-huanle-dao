// CHANNEL=webkit or chrome. Optional first argument selects a local HTML file.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL||'chrome'
const url=process.argv[2]?pathToFileURL(process.argv[2]):
  new URL('../传到iPad/魔法拼音书-6.6.4.4-三十八音试玩版.html',import.meta.url)
const browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,offline:true,
    viewport:{width:1024,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  const tap=s=>page.locator(s).tap()
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  const touch=channel==='webkit'?null:await page.context().newCDPSession(page)
  async function pointer(type,[x,y]){
    if(touch)return touch.send('Input.dispatchTouchEvent',{
      type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]
    })
    if(type==='touchEnd')return page.mouse.up()
    await page.mouse.move(x,y)
    if(type==='touchStart')await page.mouse.down()
  }
  await page.goto(url.href,{timeout:20000})
  await tap('#sound')
  await tap('[data-unit="b"]')
  await tap('[data-tab="write"]')
  const paper=page.locator('#write .pad>svg')
  for(const [width,height,zoom] of [[1024,768,1],[768,1024,1],[1194,820,.8],[1024,768,1.25]]){
    await page.setViewportSize({width,height})
    await page.evaluate(z=>document.body.style.zoom=z,zoom)
    await settle()
    const label=channel+' '+width+'x'+height+' zoom '+zoom
    // Aim using the visible paper, independently of the app's touch conversion.
    const box=await paper.evaluate(svg=>svg.getBoundingClientRect().toJSON())
    const screen=([x,y])=>[box.left+x*box.width/513,box.top+y*box.height/307]
    const aim=p=>screen(p).map(Math.round)
    async function check(group,start,end,phase){
      const path=paper.locator('.'+group+' path').last()
      const points=await path.evaluate(p=>[0,p.getTotalLength()].map(d=>{
        const pt=p.getPointAtLength(d)
        return [pt.x,pt.y]
      }))
      for(const [i,target] of [start,end].entries()){
        const [x,y]=screen(points[i])
        const error=Math.hypot(x-target[0],y-target[1])
        assert.ok(error<2,label+' '+group+' '+phase+' endpoint '+i+' off by '+error.toFixed(2)+'px')
      }
      if(phase==='tap'||phase==='down'){
        const r=await path.boundingBox()
        const error=Math.hypot(r.x+r.width/2-start[0],r.y+r.height/2-start[1])
        assert.ok(error<2,label+' '+group+' visible mark off by '+error.toFixed(2)+'px')
      }
    }
    async function drag(group,points){
      const [first,...moves]=points.map(aim)
      await pointer('touchStart',first)
      await check(group,first,first,'down')
      for(const [i,p] of moves.entries()){
        await pointer('touchMove',p)
        if(i===2){
          await settle()
          await check(group,first,p,'move')
        }
      }
      await pointer('touchEnd',moves.at(-1))
      await check(group,first,moves.at(-1),'up')
    }
    // b's guide is x=213. A real finger may be inside tolerance but off the centerline.
    await drag('traceLines',[49,67,85,103,121,139,157].map(y=>[230,y]))
    await tap('#writeReset')
    if(width===1024&&zoom===1){
      const progress=()=>page.locator('#write .pad').getAttribute('data-progress')
      await pointer('touchStart',aim([213,49]))
      await pointer('touchMove',aim([300,70]))
      await pointer('touchMove',aim([213,106]))
      await settle()
      assert.equal(await progress(),'0',label+' detour skipped part of the stroke')
      await pointer('touchMove',aim([213,49]))
      await pointer('touchMove',aim([213,79]))
      await pointer('touchEnd',aim([213,79]))
      assert.ok(Number(await progress())>0,label+' did not resume at green point')
      await check('traceLines',aim([213,49]),aim([213,79]),'resume')
      await tap('#writeReset')
    }
    await tap('#writeMode')
    await drag('freeLines',[[42,265],[112,225],[186,191],[260,159],[350,95],[468,40]])
    for(const dot of [[41,40],[258,153],[469,269]]){
      const pos=aim(dot)
      await page.touchscreen.tap(...pos)
      await check('freeLines',pos,pos,'tap')
    }
    // Individual steps can be shorter than a pen's smoothing threshold.
    if(channel==='chrome'&&width===1024&&zoom===1){
      const start=screen([154,130]),end=screen([217,130])
      await page.mouse.move(...start)
      await page.mouse.down()
      await page.mouse.move(...end,{steps:100})
      await page.mouse.up()
      await check('freeLines',start,end,'100 slow steps')
    }
    await tap('#writeReset')
    await tap('#writeMode')
    console.log(label,'trace, freehand and touch dots aligned')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
