// Play the offline file with no system speech, and exercise interruptions on a touch display.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium,webkit} from 'playwright-core'
const url=new URL('./宝贝欢乐岛.html',import.meta.url)
const script=JSON.parse(readFileSync(new URL('./voice-lines.json',import.meta.url),'utf8'))
const browser=process.env.CHANNEL==='webkit'?await webkit.launch({headless:true}):await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try{
  for(const fallback of [false,true]){
    const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},offline:true})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('network')})
    page.setDefaultTimeout(4500)
    await page.addInitScript(disable=>{
      Object.defineProperty(window,'speechSynthesis',{get(){throw Error('unexpected system voice')}})
      if(disable) for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{value:undefined})
    },fallback)
    await page.goto(url.href)
    const keys=await page.evaluate(()=>Object.keys(window.islandClips))
    assert.deepEqual(keys.sort(),Object.keys(script).sort())
    assert.deepEqual(await page.evaluate(()=>window.islandLines),script)
    if(!fallback){
      const errors=await page.evaluate(async()=>{
        const ctx=new OfflineAudioContext(1,24000,24000)
        const errors=[]
        for(const [id,mp3] of Object.entries(islandClips)){
          const buf=await ctx.decodeAudioData(Uint8Array.from(atob(mp3),s=>s.charCodeAt(0)).buffer)
          const samples=buf.getChannelData(0)
          // Single letters and syllables are shorter than an instruction.
          const single=/^(py_[a-z]|train_[a-z]{2}|tone_[a-z]{2}[1-4])$/.test(id)
          const strong=samples.reduce((n,v)=>n+(Math.abs(v)>.01?1:0),0)
          if(buf.duration<(single ? .3 : .6)||strong<ctx.sampleRate*.04||!samples.some(v=>Math.abs(v)>.05))errors.push(id)
        }
        return errors
      })
      assert.deepEqual(errors,[])
      console.log(keys.length,'non-silent MP3s decoded')
    }
    const playing=async key=>{
      try{await page.waitForFunction(k=>(document.getElementById('islandVoice').dataset.playing||'')===k,key)}
      catch{throw Error('Expected '+key+', current '+await page.locator('#islandVoice').getAttribute('data-playing'))}
    }
    async function tap(selector,key){
      await page.locator(selector).tap()
      if(key!=null)await playing(key)
    }
    await tap('#welcome','welcome')
    for(const id of [0,1,5,2,3,4,6,7,8,9,10,11]){
      const area=id>9?4:id>=8?3:id>=5?2:id<2?0:1
      await page.locator('.land').nth(area).tap()
      await playing('land'+area)
      await tap('#sheet [data-card="'+id+'"]','card'+id)
      await tap('#repeat','card'+id)
      await tap('#sheet [data-level="0"]','level0')
      await tap('#startGame')
      if(id===2){
        const key=await page.locator('.fruit-shop').evaluate(s=>s.dataset.want+s.dataset.remaining)
        await playing(key)
        await tap('.fruit-ticket',key)
      }else await playing('intro'+id)
      const hint=id===10?'intro10':'hint'+id
      await tap('#tipBtn',hint)
      assert(await page.locator('#gamePrompt').isEnabled())
      const before=await page.locator('#score').textContent()
      await tap('#gameSound','')
      assert(await page.locator('#gamePrompt').isDisabled())
      await tap('#gameSound','sound')
      await tap('#gamePrompt',hint)
      assert.equal(await page.locator('#score').textContent(),before)
      if(id===0){
        const card=page.locator('.pairs-card').first()
        await card.tap()
        await playing('animal'+await card.getAttribute('data-animal'))
      }
      if(id===3&&!fallback){
        const scenes=new Set()
        for(let i=0;i<8;i++){
          if(i)await tap('#againBtn','intro3')
          const title=await page.locator('.puzzle-cells').getAttribute('aria-label')
          scenes.add(title)
          assert(await page.locator('.puzzle-cells canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0))
          if(title.includes('小恐龙'))await page.screenshot({path:'./.review/dinosaur-tablet.png'})
        }
        assert.equal(scenes.size,8)
      }
      await tap('#gameSound','')
      if(id===2)assert.match(await page.locator('.fruit-ticket').getAttribute('aria-label'),/查看订单/)
      await tap('#gameSound','sound')
      await tap('#leaveGame','card'+id)
      await tap('#close','')
    }
    await tap('#openPinyin','pyWelcome')
    for(const id of [12,13,14,15,16,17]){
      await tap('#pinyinHub [data-card="'+id+'"]','card'+id)
      await tap('#repeat','card'+id)
      await tap('#startGame')
      const clip=id===12?'py_'+await page.locator('.py-flight').getAttribute('data-target'):
        id===13?'intro13':id===14?'train_'+await page.locator('.train-game').getAttribute('data-word'):
        id===15?await page.locator('.tone-game').evaluate(n=>'tone_'+n.dataset.syllable+n.dataset.target):
        id===16?await page.locator('.picture-game').getAttribute('data-target'):
        'py_'+await page.locator('.trace-game').getAttribute('data-letter')
      await playing(clip)
      await tap('#gamePrompt',clip)
      await tap('#gameSound','')
      assert(await page.locator('#gamePrompt').isDisabled())
      if(id===12)assert.equal(await page.locator('.py-speech strong').textContent(),clip[3]==='a'?'ɑ':clip[3])
      await tap('#gameSound',id===12||id>=15?clip:'sound')
      await tap('#leaveGame','card'+id)
      await tap('#close','')
    }
    await tap('#pyBack','')
    await tap('#settings')
    await tap('[data-pref=voice]','')
    await tap('#close')
    await tap('#welcome','')
    await tap('#settings')
    await tap('[data-pref=voice]','welcome')
    await tap('#close','')
    await page.evaluate(()=>{const b=document.querySelector('#welcome');b.click();document.querySelector('#sound').click()})
    await page.waitForTimeout(300)
    await playing('')
    assert.deepEqual(errors,[])
    await page.close()
    console.log(fallback?'HTML audio':'Web Audio','eighteen games, mute, replay, interruption OK')
  }
}finally{await browser.close()}
