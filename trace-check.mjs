import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
await mkdir('.review',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({hasTouch:true,isMobile:true,offline:true,viewport:{width:1024,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=new URL('./docs/index.html',import.meta.url)
 await p.goto(url.href)
 p.setDefaultTimeout(4700)
 const tap=s=>p.locator(s).tap()
 await tap('#sound');await tap('#openPinyin');await tap('#pinyinHub [data-card="17"]')
 const counts={o:1,a:2,e:1,i:2,u:2,v:4,b:2,p:2,m:3,f:2,d:2,t:2,n:2,l:1}
 const done=new Set()
 for(const [level,seed] of [[1,.88],[2,.30],[2,.50],[0,.5]]){
   await tap('#sheet [data-level="'+level+'"]')
   // Choose complementary reproducible shuffles and restore randomness immediately.
   await p.evaluate(seed=>{const saved=Math.random;try{Math.random=()=>seed;document.getElementById('startGame').click()}finally{Math.random=saved}},seed)
   for(let i=0;i<level+3;i++){
     const selector='.trace-game[data-step="'+i+'"]'
     await p.locator(selector).waitFor()
     const letter=await p.getAttribute(selector,'data-letter')
     const strokes=p.locator('.trace-guide')
     assert.equal(await strokes.count(),counts[letter])
     if(!done.has(letter))await p.screenshot({path:'.review/letter55-'+letter+'.png'})
     for(let n=0;n<counts[letter];n++){
       const points=await strokes.nth(n).evaluate(el=>{
        const m=el.getScreenCTM(),l=el.getTotalLength(),N=l<5?0:Math.ceil(l/13)
        return Array.from({length:N+1},(_,j)=>{const {x,y}=el.getPointAtLength(l*j/(N||1)).matrixTransform(m);return [x,y]})
       })
       if(points.length===1)await p.touchscreen.tap(...points[0])
       else{
         if(letter==='i'&&!n){
           for(const pt of points.slice(1))await p.mouse.click(...pt)
           assert.equal(await p.getAttribute(selector,'data-progress'),'0')
         }
         await p.mouse.move(...points[0]);await p.mouse.down()
         for(const pt of points.slice(1))await p.mouse.move(...pt)
         await p.mouse.up()
       }
       if(n+1<counts[letter]){
         assert.equal(await p.getAttribute(selector,'data-stroke'),String(n+1))
         assert.equal(await p.textContent('#score'),i+' / '+(3+level))
       }
     }
     assert.equal(await p.textContent('#score'),(i+1)+' / '+(3+level),letter)
     done.add(letter)
   }
   await tap('#leaveGame')
 }
 console.log('Traced',Array.from(done).join(' '),'including four gestures for ü. No points for stationary taps.')
 assert.equal(done.size,14)
 assert.deepEqual(errors,[])
}finally{await b.close()}
