// Exercise real prompt completion and interruptions in the packaged file, offline.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const url=new URL('../传到iPad/魔法拼音书-6.6.4.4-三十八音试玩版.html',import.meta.url)
const initials=[
  ['p','a','pa'],['m','a','ma'],['f','a','fa'],
  ['d','a','da'],['t','i','ti'],['n','v3','nv'],['l','a','la'],
  ['g','e','ge'],['k','u','ku'],['h','e','he'],
  ['j','i','ji'],['q','i','qi'],['x','i','xi'],
  ['zh','u','zhu'],['ch','e','che'],['r','e4','re'],
  ['z','u2','zu'],['c','a','ca'],['s','a3','sa'],['y','a','ya'],['w','a','wa']
]
const lessons=[
  ['a','m','a','ma'],
  ['b','b','a','ba'],
  ['sh','sh','u','shu'],
  ['ai','p','ai','pai'],
  ['o','b','o','bo'],
  ['e','g','e','ge'],
  ['i','j','i','ji'],
  ['u','zh','u','zhu'],
  ['v','n','v3','nv'],
  ...initials.map(([id,final,word])=>[id,id,final,word]),
  ['ei','b','ei','bei'],
  ['ui','g','ui','gui'],
  ['ao','m','ao','mao'],
  ['ou','d','ou','dou'],
  ['iu','n','iu2','niu'],
  ['ie','t','ie','tie'],
  ['ve','x','ve','xue'],
  ['er',null,null,'er']
]
const selected=process.env.ONLY_UNITS?process.env.ONLY_UNITS.split(',').map(id=>id.trim()):lessons.map(([id])=>id)
assert.equal(new Set(selected).size,selected.length,'Duplicate lesson in ONLY_UNITS')
for(const id of selected)assert.ok(lessons.some(([key])=>key===id),'Unknown lesson in ONLY_UNITS: '+id)
const withCue=new Set(lessons.slice(4).map(([id])=>id))
const finals={a:'ā',o:'ō',e:'ē',i:'ī',u:'ū',ai:'āi',v3:'ǚ',e4:'è',u2:'ú',a3:'ǎ',
  ei:'ēi',ui:'uī',ao:'āo',ou:'ōu',iu2:'iú',ie:'iē',ve:'üē'}
// er is an independent syllable with three tones here. It has no initial.
const partsFor=(id,initial,final,word)=>id==='er'?['py_er','py_er3','py_er4']:['py_'+initial,'py_'+final,'train_'+word]
const erWords=[['儿','word_child'],['耳','word_ear'],['二','word_two']]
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
    const examples=id==='er'?erWords.map(([,key])=>key):['word_'+word]
    for(const key of ['py_'+id,'verse_'+id,...partsFor(id,initial,final,word),'join_'+word,...examples]){
      expected.add(key)
    }
  }
  assert.equal(lessons.length,38)
  assert.equal(expected.size,222)
  assert.deepEqual(Object.keys(clips).sort(),[...expected].sort())
  console.log('Decoded',expected.size,'clips, longest in ms',Math.max(...Object.values(clips)))
  let score=0
  for(const [id,initial,final,word] of lessons){
    if(!selected.includes(id))continue
    await tap('[data-unit='+id+']')
    const single=id==='er'?'py_er3':'py_'+id
    await playing(single)
    if(withCue.has(id)){
      await tap('#read .cue')
      await playing('cue_'+id)
    }
    const gems=el('#read .gem')
    assert.equal(await gems.count(),3)
    // Draw the tone separately to keep the single-storey ɑ.
    const labels=await gems.evaluateAll(nodes=>nodes.map(node=>{
      const letter=node.querySelector('.accent')?.textContent
      const mark=node.querySelector('.accent.third')?'\u030c':'\u0304'
      const text=letter?node.textContent.replace(letter,letter+mark):node.textContent
      return text.trim().replaceAll('ɑ','a').normalize('NFC')
    }))
    const onset=initial==='g'?'ɡ':initial
    const expectedLabels=id==='er'?['ér','ěr','èr']:[onset,finals[final],id==='ve'?'xuē':onset+finals[final]]
    assert.deepEqual(labels,expectedLabels,id+' displayed sounds')
    if(id==='er')assert.equal(await el('.visual-word').getAttribute('aria-label'),'耳')
    const parts=partsFor(id,initial,final,word)
    for(const [i,part] of parts.entries()){
      await gems.nth(i).tap()
      await playing(part)
      if(id==='er'){
        assert.equal(await el('.visual-word').getAttribute('aria-label'),erWords[i][0])
        await tap('.visual-word')
        await playing(erWords[i][1])
      }
    }
    await tap('#read .hero')
    await playing(single)
    if(id==='er')assert.equal(await el('.visual-word').getAttribute('aria-label'),'耳')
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
    if(id==='er')assert.equal(await el('.visual-word').getAttribute('aria-label'),'二')
    await tap('.visual-word')
    await playing(id==='er'?'word_two':'word_'+word)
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
  if(!selected.includes('ai')){
    await tap('#listen')
    await el('#listen.readDone').waitFor()
  }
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
  assert.equal(await el('#count').textContent(),String(new Set([...selected,'ai']).size))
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
