// Exercise real prompt completion and interruptions in the packaged file, offline.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const url=new URL('../传到iPad/魔法拼音书-6.6.4.2-九音试玩版.html',import.meta.url)
const lessons=[
  ['a','m','a','ma'],
  ['b','b','a','ba'],
  ['sh','sh','u','shu'],
  ['ai','p','ai','pai'],
  ['o','b','o','bo'],
  ['e','g','e','ge'],
  ['i','j','i','ji'],
  ['u','zh','u','zhu'],
  ['v','n','v3','nv']
]
const withCue=new Set(['o','e','i','u','v'])
const errors=[]
const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,offline:true})
  p.setDefaultTimeout(7300)
  p.on('pageerror',e=>errors.push(e.message))
  const el=s=>p.locator(s),tap=s=>el(s).tap()
  const playing=key=>p.waitForFunction(k=>document.querySelector('#voice').dataset.playing===k,key)
  const quiet=async()=>assert.equal(await el('#voice').getAttribute('data-playing'),null)
  await p.goto(url.href,{timeout:20000})
  const clips=await p.evaluate(async()=>{
    const ctx=new AudioContext()
    const durations={}
    for(const [key,encoded] of Object.entries(window.bookAudio)){
      const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
      if(!buffer.getChannelData(0).some(n=>Math.abs(n)>.01))throw Error('Silent clip '+key)
      durations[key]=Math.round(buffer.duration*1000)
    }
    await ctx.close()
    return durations
  })
  const expected=new Set(['pyTry','pyYes','traceDot','traceArrow','win17'])
  for(const [id,initial,final,word] of lessons){
    if(withCue.has(id))expected.add('cue_'+id)
    for(const key of ['py_'+id,'py_'+initial,'py_'+final,'verse_'+id,'train_'+word,'join_'+word,'word_'+word]){
      expected.add(key)
    }
  }
  assert.equal(expected.size,62)
  assert.deepEqual(Object.keys(clips).sort(),[...expected].sort())
  console.log('Decoded speech in ms',clips)
  let score=0
  for(const [id,initial,final,word] of lessons){
    await tap('[data-unit='+id+']')
    await playing('py_'+id)
    if(withCue.has(id)){
      await tap('#read .cue')
      await playing('cue_'+id)
    }
    const gems=el('#read .gem')
    assert.equal(await gems.count(),3)
    const parts=['py_'+initial,'py_'+final,'train_'+word]
    for(const [i,part] of parts.entries()){
      await gems.nth(i).tap()
      await playing(part)
    }
    await tap('#read .hero')
    await playing('py_'+id)
    await p.waitForFunction(()=>!document.querySelector('#voice').dataset.playing)
    await tap('#listen')
    await playing('verse_'+id)
    await p.waitForFunction(()=>!document.querySelector('#voice').dataset.playing)
    await el('#listen.readDone').waitFor()
    await tap('#join')
    await playing('join_'+word)
    for(let i=0;i<3;i++){
      await el('#read .gem.lit').waitFor()
      await p.waitForFunction(index=>document.querySelectorAll('#read .gem')[index].classList.contains('lit'),i)
    }
    await el('#join.readDone').waitFor()
    assert.equal(await el('#count').textContent(),String(++score))
    await tap('.visual-word')
    await playing('word_'+word)
    if(withCue.has(id)){
      await tap('[data-tab=play]')
      await playing('py_'+id)
    }
    await tap('#back')
    await quiet()
    console.log(id,'single sound, three tiles, rhyme, blend, example and read star OK')
  }
  await tap('[data-unit=b]')
  await tap('[data-tab=write]')
  await tap('#writeDemo')
  await playing('traceArrow')
  await tap('#writeDemo')
  await quiet()
  await tap('[data-tab=play]')
  await playing('py_b')
  await tap('[data-sound=p]')
  await playing('pyTry')
  await tap('#settings')
  await p.waitForTimeout(150)
  await quiet()
  await tap('[data-option=slow]')
  await tap('#panel .close')
  await playing('py_b')
  assert.deepEqual(await el('#voice').evaluate(n=>[n.playbackRate,n.preservesPitch]),[0.85,true])
  // Slow speech uses the media element. Capture its natural end before the
  // application clears the current key, regardless of the clip's duration.
  await el('#voice').evaluate(player=>{
    function onEnd(){
      if(player.dataset.playing!=='pyYes')return
      window.cheerFinished={ended:player.ended,phase:document.querySelector('.choices').dataset.phase}
      player.removeEventListener('ended',onEnd,true)
    }
    player.addEventListener('ended',onEnd,true)
  })
  await tap('[data-sound=b]')
  await playing('pyYes')
  await playing('py_b')
  assert.deepEqual(await p.evaluate(()=>window.cheerFinished),{ended:true,phase:'popping'})
  await tap('[data-sound=b]')
  await tap('#stars')
  await el('.choices[data-phase="asking"]').waitFor()
  await quiet()
  await tap('#panel .close')
  await playing('py_b')
  await tap('#sound')
  await quiet()
  await tap('#sound')
  await playing('py_b')
  await tap('#back')
  await quiet()
  console.log('Demo cancellation, mute, slow speech, replay after settings and stars OK')

  // The slow player should light each block near its recorded onset, even after
  // the settings change and a trip back to the catalog.
  await tap('[data-unit=ai]')
  await tap('#join')
  await playing('join_pai')
  const cues=[]
  for(let i=0;i<3;i++){
    const cue=await p.waitForFunction(index=>{
      const player=document.querySelector('#voice')
      if(player.dataset.playing==='join_pai'&&document.querySelectorAll('#read .gem')[index].classList.contains('lit')){
        return {rate:player.playbackRate,ms:Math.round(player.currentTime*1000)}
      }
    },i)
    const {rate,ms}=await cue.jsonValue()
    assert.equal(rate,0.85)
    assert.ok(Math.abs(ms-[0,650,1430][i])<190,'Slow cue '+i+' at '+ms+' ms')
    cues.push(ms)
  }
  await el('#join.readDone').waitFor()
  await tap('#back')
  assert.equal(await el('#count').textContent(),String(lessons.length))
  console.log('Slow blend cues in audio time (ms)',cues)

  // Refuse all media playback, with no Web Audio API, in this isolated page.
  await p.evaluate(()=>localStorage.removeItem('happy-island.pinyin-book.v1'))
  await p.addInitScript(()=>{
    window.AudioContext=window.webkitAudioContext=undefined
    HTMLMediaElement.prototype.play=()=>Promise.reject(Error('Playback unavailable'))
  })
  await p.reload()
  await tap('[data-unit=ai]')
  await tap('#listen')
  await tap('#join')
  await el('#join.readDone').waitFor()
  assert.equal(await el('#count').textContent(),'1')
  await tap('[data-tab=play]')
  await el('.air .teach .syll').waitFor()
  assert.equal(await el('.air .teach .syll').textContent(),'ɑi')
  assert.deepEqual(errors,[])
  console.log('Silent fallback OK')
}finally{await browser.close()}
