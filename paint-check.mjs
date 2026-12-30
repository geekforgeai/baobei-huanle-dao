// Long drawings, offline album and template checks beyond the common game suite.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const url=new URL(process.env.SOURCE?'./index.html':'./宝贝欢乐岛.html',import.meta.url).href
const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try{
 const p=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,offline:true})
 const errs=[]
 p.on('pageerror',e=>errs.push(e.message))
 p.setDefaultTimeout(5000)
 const click=s=>p.locator(s).tap()
 const draw=async(x,y)=>{
   const b=await p.locator('.paint-paper').boundingBox()
   await p.touchscreen.tap(b.x+b.width*x/600,b.y+b.height*y/450)
 }
 const shot=name=>process.env.SOURCE||process.env.SHOTS==='0'?Promise.resolve():p.screenshot({path:'.review/art43-'+name+'.png'})
 const colors=i=>click('.paint-color[data-color="'+i+'"]')
 const open=async()=>{
   await p.locator('.land').nth(3).tap()
   await click('#sheet [data-card="8"]')
   await click('#startGame')
   await p.locator('.paint-paper').waitFor()
 }
 const hash=()=>p.locator('.paint-paper').evaluate(c=>c.toDataURL().slice(-5000))
 await p.goto(url)
 await open()
 await shot('start')
 await click('[data-tool="fill"]')
 for(const [k,x,y] of [[5,34,60],[2,87,236],[8,489,264],[7,131,382],[3,130,359]]){await colors(k);await draw(x,y)}
 const art=await hash()
 for(const n of ['whale','rocket','paper']){
   await click('.paint-theme')
   await shot(n)
 }
 await click('.paint-theme')
 assert.equal(await hash(),art)
 await click('[data-tool="stamp"]')
 await shot('stamps')
 await click('[data-stamp="1"]')
 await draw(470,190)
 await click('button[data-tool="brush"]')
 await shot('tablet')
 await click('.paint-save')
 await click('.paint-album')
 await shot('gallery')
 const thumbnail=p.locator('.paint-thumb img').first()
 const small=await thumbnail.boundingBox()
 await thumbnail.tap()
 await p.locator('dialog.paint-gallery.enlarged').waitFor()
 assert((await thumbnail.boundingBox()).width>small.width)
 assert.equal(await p.locator('.paint-thumb:visible').count(),1)
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.paint-gallery').isVisible(),true)
 assert.equal(await p.locator('.paint-gallery.enlarged').count(),0)
 await click('.paint-close')
 await click('.paint-theme')
 await click('.paint-theme')
 await click('.paint-theme')
 await click('[data-tool="rainbow"]')
 await p.setViewportSize({width:390,height:844})
 await shot('portrait')
 await p.setViewportSize({width:568,height:320})
 await shot('short')
 await p.setViewportSize({width:1024,height:768})
 await p.locator('.paint-paper').evaluate(c=>{
   const r=c.getBoundingClientRect()
   for(let i=0;i<100;i++){
     const pt={pointerId:1,isPrimary:true,bubbles:true,clientX:r.left+25+i%10*20,clientY:r.top+30+Math.floor(i/10)*20}
     c.setPointerCapture=()=>{}
     for(const type of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(type,pt))
   }
 })
 assert.equal(await p.locator('.paint-studio').getAttribute('data-strokes'),'100')
 await p.evaluate(()=>{for(let i=0;i<60;i++)document.querySelector('.paint-undo').click()})
 assert.equal(await p.locator('.paint-finish').isEnabled(),true)
 assert.equal(await p.locator('.paint-save').isEnabled(),true)
 await click('#leaveGame')
 await p.reload()
 await open()
 await click('.paint-album')
 assert(await p.locator('.paint-thumb').count()>=2)
 await click('.paint-close')
 // Closing the page during drawing should leave a picture in the album,
 // without granting a badge for a painting the child never marked finished.
 await click('button[data-tool="brush"]')
 const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('happy-island.art.v1')).length)
 for(let i=0;i<7;i++){
   await draw(197+i*20,220)
   await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
 }
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('happy-island.art.v1')).length),Math.min(6,before+1),'background drafts filled the album')
 const last=await p.locator('.paint-paper').evaluate(c=>c.toDataURL())
 await p.reload()
 await open()
 await click('.paint-album')
 assert(await thumbnail.evaluate((img,src)=>img.src===src,last),'the last drawing was lost on reload')
 await click('.paint-close')
 await click('#leaveGame')
 assert.equal(await p.locator('#sheet [data-level] .star').count(),0)
 await click('#sheet [data-level="1"]')
 await click('#startGame')
 await draw(151,145)
 await draw(206,145)
 await p.locator('.paint-paper').evaluate(c=>{
   const r=c.getBoundingClientRect()
   c.setPointerCapture=()=>{}
   c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,isPrimary:true,bubbles:true,clientX:r.left+60,clientY:r.top+40}))
 })
 await p.setViewportSize({width:768,height:1024})
 await p.locator('.paint-finish:enabled').waitFor()
 assert.equal(await p.locator('#score').textContent(),'3 / 3')
 assert.match(await p.locator('#gamePrompt').textContent(),/可以点完成/)
 await click('#leaveGame')
 assert.equal(await p.locator('#sheet [data-level] .star').count(),0)
 assert.deepEqual(errs,[])
 console.log('Templates, 100 strokes, undo, PNG and local album OK')
}finally{await browser.close()}
