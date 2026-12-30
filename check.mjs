// Development smoke tests. Requires playwright-core and Chrome (or CHANNEL=msedge).
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium,webkit} from 'playwright-core'
const output=fileURLToPath(new URL('./.review/',import.meta.url))
await mkdir(output,{recursive:true})
const browser=process.env.CHANNEL==='webkit'?await webkit.launch({headless:true}):await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
const errors=[]
const snapshots=process.env.SHOTS!=='0'
const regions=['森林乐园','智慧城堡','欢乐游乐场','创意小屋','亲子广场']
const cases=[
  [1280,720,'home'],[390,844,'portrait'],[844,390,'mobile'],[1024,768,'tablet'],
  [320,568,'mini'],[667,375,'short'],[568,320,'compact'],[768,1024,'pad'],[1440,900,'notebook']
]
try{
  for(const [width,height,name] of cases){
    if(process.env.CASES && !process.env.CASES.split(',').includes(name))continue
    const page=await browser.newPage({viewport:{width,height},isMobile:width<1100,hasTouch:width<1100,offline:true})
    page.setDefaultTimeout(4000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected remote request')})
    const shot=async label=>{ if(snapshots)await page.screenshot({path:resolve(output,name+label+'.png')}) }
    const click=async sel=>{const target=page.locator(sel);if(width<1100)await target.tap();else await target.click()}
    const checkFit=async view=>{
      const overflow=await page.locator('#popup').evaluate(d=>[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight])
      if(overflow[0]>1||overflow[1]>1)console.log(name,view,'overflow',overflow)
      assert(overflow[0]<3&&overflow[1]<3)
    }
    await page.goto(new URL(process.env.SOURCE?'index.html':'宝贝欢乐岛.html',import.meta.url).href)
    await page.waitForFunction(()=>document.getElementById('toys').naturalWidth>0 && !document.getElementById('life').hidden)
    await page.waitForTimeout(220)
    console.log(name,'scroll',await page.evaluate(()=>[document.body.scrollWidth-innerWidth,document.body.scrollHeight-innerHeight]))
    assert.equal(await page.locator('#count').textContent(),'0')
    assert(await page.locator('.tools button').evaluateAll(buttons=>buttons.every(b=>{
      const r=b.getBoundingClientRect()
      return r.top>=0 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight
    })),name+' clipped a tool')
    await shot('')
    const hits=await page.evaluate(()=>{
      const box=document.getElementById('map').getBoundingClientRect()
      const points=[[845,547],[1160,549],[1220,624],[420,599],[299,535],[724,543],[1200,554],[340,844],[1130,849],
        [632,678],[727,647],[812,670],[717,757],[728,850],[845,818],[428,516],[127,183],[1296,187],[1386,186]]
      if(box.width<750){
        // Small screens group both controls in a single larger pill.
        const step=Math.max(44,box.width*.0725)
        points.splice(-2,2,...[1.5,.5].map(n=>[1448*(.99-n*step/box.width),180]))
      }
      return points.map(([x,y])=>{
        const button=document.elementFromPoint(box.x+box.width*x/1448,box.y+box.height*y/1086)?.closest('button')
        return button?.id || button?.ariaLabel
      })
    })
    assert.deepEqual(hits,[regions[1],regions[2],regions[4],regions[3],...regions,...Array(6).fill('openPinyin'),regions[0],'stars','sound','settings'])
    await click('#openPinyin')
    assert.equal(await page.isVisible('#pinyinHub'),true)
    await click('#pyBack')
    if(name==='home'){
      await page.setViewportSize({width:1448,height:1086})
      for(const time of [0,1.2,3,5]){
        await page.evaluate(t=>{
          const canvas=document.getElementById('life'),g=canvas.getContext('2d'),img=document.getElementById('art')
          if(!window.samples)window.samples=[createWheel(img),createSeesaw(img),createStorybook(img)]
          if(!window.testCanvas){
            window.testCanvas=document.createElement('canvas')
            testCanvas.width=1448;testCanvas.height=1086
            testCanvas.style='position:fixed;left:0;top:0;z-index:99'
            document.body.append(testCanvas)
          }
          const s=testCanvas.getContext('2d')
          s.drawImage(img,0,0)
          for(const draw of samples){s.save();draw(s,t);s.restore()}
        },time)
        if(snapshots)await page.screenshot({path:resolve(output,'motion'+time+'.png'),clip:{x:520,y:222,width:872,height:676},captureBeyondViewport:true})
      }
      await page.evaluate(()=>testCanvas.remove())
      await page.setViewportSize({width,height})
    }
    await click('#sound')
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
    await click('#settings')
    await click('[data-pref="motion"]')
    assert.equal(await page.isVisible('#life'),false)
    await checkFit('settings')
    if(name==='home'){
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.waitForTimeout(90)
      assert.equal(await page.isVisible('#life'),false)
    }
    await shot('-settings')
    await click('#close')
    let count=0
    for(let i=0;i<5;i++){
      const button=page.locator('.land').nth(i)
      await button.click()
      assert.equal(await page.textContent('#heading'),regions[i])
      await checkFit(regions[i])
      if(i===1)await shot('-area')
      const indices=await page.locator('#sheet .card').evaluateAll(els=>els.map(n=>n.dataset.card))
      for(const index of indices){
        await click('#sheet [data-card="'+index+'"]')
        await checkFit('preview')
        if(index==='2')await shot('-card')
        assert.equal(await page.textContent('#count'),String(++count))
        await click('#back')
        assert.equal(await page.textContent('#heading'),regions[i])
      }
      await page.keyboard.press('Escape')
      assert.equal(await page.isVisible('#popup'),false)
    }
    assert.equal(count,12)
    await click('#stars')
    await checkFit('book')
    assert.equal(await page.locator('#sheet .found').count(),12)
    assert.deepEqual(await page.locator('.book-stats b').allTextContents(),['12 / 18','0 / 54'])
    assert.equal(await page.locator('.level-stars .bead').count(),54)
    await shot('-album')
    await click('#sheet [data-card="11"]')
    await click('#close')
    await page.reload()
    assert.equal(await page.textContent('#count'),'12')
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
    await click('#sound')
    if(await page.isVisible('#quick')){
      await click('#quick [data-card="0"]')
      assert.equal(await page.textContent('#heading'),'动物翻翻乐')
      await click('#close')
    }
    await click('#settings')
    await click('[data-pref="motion"]')
    await click('#close')
    await page.waitForFunction(()=>!document.getElementById('life').hidden)
    if(name==='tablet'||name==='pad'||name==='mini'||name==='short'){
      // Simulate a second window completing levels after this one opened.
      await page.evaluate(()=>{
        const key='happy-island.lobby.v1', data=JSON.parse(localStorage.getItem(key))
        data.badges=['0-0','0-1','0-2','1-0','2-0','2-1','4-0','5-0','7-1','8-0','9-0','10-1','11-0','11-2','11-2','18-0',null,['8-1']]
        localStorage.setItem(key,JSON.stringify(data))
      })
      await click('#sound')
      await page.reload()
      await click('#stars')
      assert.deepEqual(await page.locator('.book-stats b').allTextContents(),['12 / 18','14 / 54'])
      assert.equal(await page.locator('.level-stars .lit').count(),14)
      assert.equal(await page.locator('#sheet [data-card="11"] .lit').count(),2)
      await checkFit('progress')
      await page.waitForTimeout(300)
      await shot('-progress45')
      await click('#sheet [data-card="11"]')
      assert.deepEqual(await page.locator('#sheet [data-level]:has(.star)').evaluateAll(list=>list.map(el=>el.dataset.level)),['0','2'])
      await click('#close')
    }
    if(name==='home'){
      await page.addInitScript(()=>{
        Object.defineProperty(window,'speechSynthesis',{value:undefined})
        Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled')}})
      })
      await page.reload()
      await click('#settings')
      assert.match(await page.textContent('.local'),/本次打开/)
      await click('#close')
      await click('.land:first-child')
      await click('#sheet .card:first-child')
      await click('#repeat')
      await page.waitForFunction(()=>document.querySelector('#islandVoice').dataset.playing==='card0')
      assert.equal(await page.textContent('#notice'),'')
      assert.equal(await page.textContent('#count'),'1')
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('All lobby checks passed.')
} finally { if(errors.length)console.log(errors);await browser.close() }
