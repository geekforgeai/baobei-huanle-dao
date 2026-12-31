// Check the actual handoff file in isolation. Use CHANNEL=webkit for WebKit.
import {chromium,webkit} from 'playwright-core'
import {readFileSync,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const local=name=>new URL(name,import.meta.url)
const online=local('./docs/index.html')
const url=existsSync(local('宝贝欢乐岛.html'))?local('宝贝欢乐岛.html'):online
const data=readFileSync(url)
const published=readFileSync(online,'utf8')
const tag=published.match(/^ *<meta name="island-catalog" content="(?:games\/|https:\/\/[^"]+\/)catalog\.json">\n/m)?.[0]
assert(tag,'Missing online catalog')
const webTitle='<title>宝贝欢乐岛 6.6.4.4 · 魔法拼音书试玩</title>'
assert(published.includes(webTitle),'Missing book release title')
if(url!==online)assert.equal(published.replace(tag,'').replace(webTitle,'<title>宝贝欢乐岛 6.5 · 亲子游戏大厅</title>')===data.toString('utf8'),true,'Builds should differ only by the catalog tag and release title')
const normalize=s=>s.replace(/\r\n/g,'\n')
const html=normalize(url===online?published.replace(tag,''):data.toString('utf8'))
assert(!html.includes('<meta name="island-catalog"'))
assert(!/(?:src|href)\s*=\s*["'](?!(?:data:|#))|https?:\/\/(?!www\.w3\.org\/)|file:\/\/[^\s]|X-Amz-Signature|X-Goog-Signature|sediment:\/\//i.test(html),'External or local URL in package')
const entry=readFileSync(local('index.html'),'utf8')
for(const [,n] of entry.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)){
  assert(html.includes(normalize(readFileSync(local(n),'utf8')).trim()),'Outdated '+n)
}
const {CHANNEL='chrome',SHOTS}=process.env
const dest=local('.review/65/ipad/')
mkdirSync(dest,{recursive:true})
const browser=CHANNEL==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,channel:CHANNEL})
try{
  const wide={width:1180,height:820},tall={width:820,height:1180}
  const page=await browser.newPage({viewport:wide,isMobile:true,hasTouch:true,offline:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url.href)errors.push(r.url().slice(0,125))})
  const el=s=>page.locator(s)
  const tap=s=>el(s).tap()
  const shot=async tag=>{
    if(SHOTS==='0')return
    await page.screenshot({path:fileURLToPath(new URL(CHANNEL+'-'+tag+'.png',dest))})
  }
  const resize=async size=>{
    await page.setViewportSize(size)
    await page.waitForFunction(s=>s.width===innerWidth&&s.height===innerHeight,size)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  }
  await page.goto(url.href)
  assert((await page.title()).includes(url===online?'6.6.4.4':'6.5'))
  assert.deepEqual(await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(i=>i.decode()))
    return [document.images.length,[...document.images].every(i=>i.src.startsWith('data:image/')&&i.naturalWidth>0),
      Object.keys(window.islandGames).length,Object.keys(window.islandClips).length]
  }),[7,true,18,202])
  // Render only the new layer. Sea glints and the moving rides must not
  // generate false positives for a stationary book.
  const motion=await page.evaluate(()=>{
    const img=document.querySelector('#art')
    const c=document.createElement('canvas')
    c.width=410;c.height=320
    const g=c.getContext('2d',{willReadFrequently:true})
    g.translate(-520,-580)
    const book=createStorybook(img)
    const patches=[[604,630,80,82],[690,600,72,96],[775,630,75,84],
      [567,620,35,35],[555,667,27,31],[647,595,25,27],[833,608,25,25],
      [854,644,15,15],[863,665,25,25],[550,737,344,61],[589,806,267,76]]
    const frames=[0,.45,.9,1.4,1.9,2.3,2.83].map(t=>{
      g.drawImage(img,0,0);book(g,t)
      return patches.map(([x,y,w,h])=>g.getImageData(x-520,y-580,w,h).data)
    })
    return frames[0].map((pixels,i)=>Math.max(...frames.slice(1).map(f=>{
      let changed=0
      for(let j=0;j<pixels.length;j+=4)
        if(Math.abs(pixels[j]-f[i][j])+Math.abs(pixels[j+1]-f[i][j+1])+Math.abs(pixels[j+2]-f[i][j+2])>25)changed++
      return changed
    })))
  })
  assert(motion.slice(0,3).every(n=>n>900),'A letter stopped floating '+motion)
  assert(motion.slice(3,9).every(n=>n>5),'A star stopped twinkling '+motion)
  assert.deepEqual(motion.slice(9),[0,0],'The book or sign moved')
  assert.equal(await el('#life').isVisible(),false,'Reduced motion should show the still illustration')
  console.log(CHANNEL,'three moving letters, six glowing stars and fixed pages OK')
  const fits=async s=>{
    const clipped=await el(s).evaluateAll(nodes=>nodes.filter(b=>{
      const r=b.getBoundingClientRect()
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
      return !(b===hit||b.contains(hit))||r.width<1||r.height<1||r.left < -1||r.top < -1||r.right>innerWidth+1||r.bottom>innerHeight+1
    }).map(b=>b.id||b.className))
    assert.deepEqual(clipped,[],s+' clipped or obscured')
  }
  await shot('island')
  await tap('#sound')
  await tap('#openPinyin')
  for(const [width,height] of [[1024,768],[768,1024],[1366,1024],[1024,1366],[820,1180],[1180,820]]){
    await resize({width,height})
    await fits('.py-door,#pyStars,#pyBack,#pySound,#pyPrefs')
    if(width<height){
      assert.equal(await el('.py-practice button').count(),14)
      await fits('.py-practice button')
    }
    if(width===820)await shot('practice')
  }
  await shot('park')
  const ui=[
    ['.py-flight','.py-balloon','sound'],['.friends','.friend-animal','letter'],
    ['.train-game','.train-pick','letter'],['.tone-game','.tone-slide','tone'],
    ['.picture-game','.picture-pick','key'],['.trace-game','.trace-guide','letter']
  ]
  for(const [k,[root,pick,key]] of ui.entries()){
    const id=k+12
    await tap('#pinyinHub [data-card="'+id+'"]')
    await tap('#sheet [data-level="'+(id===17?0:2)+'"]')
    await tap('#startGame')
    await el(root).waitFor()
    const info=()=>el(root).evaluate(e=>JSON.stringify({...e.dataset}))
    const initial=await info()
    const controls='#leaveGame,#againBtn,#tipBtn,#gameSound,'+(id===17?'.trace-listen':pick)
    await fits(controls)
    const drag=async(from,to)=>{
      const pts=await el(pick).first().evaluate((path,[a,b])=>{
        const m=path.getScreenCTM(),len=path.getTotalLength()
        return Array.from({length:19},(_,i)=>{
          const {x,y}=path.getPointAtLength((a+(b-a)*i/18)*len).matrixTransform(m)
          return [x,y]
        })
      },[from,to])
      await page.mouse.move(...pts[0])
      await page.mouse.down()
      for(const pt of pts.slice(1))await page.mouse.move(...pt)
      await page.mouse.up()
    }
    if(id===17){
      await drag(0,.47)
      assert(Number(await el(root).getAttribute('data-progress'))>0)
      await tap('.trace-wipe')
      assert.equal(await info(),initial)
      await drag(0,.48)
    }
    const state=await info()
    await resize(tall)
    await fits(controls)
    assert.equal(await info(),state,'Rotation changed question '+id)
    await shot('tall-'+id)
    if(id===17)await drag(.48,1)
    else if(id===13){
      const letter=await el(pick).first().getAttribute('data-letter')
      await el(pick).first().tap()
      await tap('.friend-block[data-letter="'+letter+'"]')
    }else await tap(pick+'[data-'+key+'="'+JSON.parse(initial).target+'"]')
    await page.waitForFunction(()=>document.querySelector('#score').textContent.startsWith('1 /'))
    await resize(wide)
    await page.waitForTimeout(140)
    assert.match(await el('#score').textContent(),/^1\s*\//)
    await shot('wide-'+id)
    await tap('#leaveGame')
    await tap('#close')
    await el('#pinyinHub').waitFor()
    console.log(CHANNEL,id,'turn, input, score and exit OK')
  }
  await tap('#pyBack')
  assert.equal(await el('#count').textContent(),'6')
  assert.deepEqual(errors,[])
  console.log(CHANNEL,'single file, all assets and six Pinyin games OK')
}finally{await browser.close()}
