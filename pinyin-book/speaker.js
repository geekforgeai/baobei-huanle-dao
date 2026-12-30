'use strict'
// The reusable player owns a single prompt, including delayed buffer decodes.
// Its promise always settles on interruption so callers can stop their cues.
window.bookSpeaker=function bookSpeaker(player,prefs){
  let context, active
  const buffers=new Map()
  function ready(){
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)return
    context ||= new AC()
    if(context.state!=='running')context.resume().catch(()=>{})
    return context
  }
  function pop(){
    if(!prefs.sound||document.hidden)return
    try{
      const ctx=ready()
      if(!ctx)return
      const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
      osc.frequency.setValueAtTime(340,t)
      osc.frequency.exponentialRampToValueAtTime(860,t+.064)
      gain.gain.setValueAtTime(.001,t)
      gain.gain.exponentialRampToValueAtTime(.048,t+.012)
      gain.gain.exponentialRampToValueAtTime(.001,t+.09)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t);osc.stop(t+.1)
      osc.onended=()=>{osc.disconnect();gain.disconnect()}
    }catch{}
  }
  function stop(){if(active)active.end(false)}
  function speak(key,onStart){
    stop()
    const data=window.bookAudio[key]
    if(!prefs.sound||!data||document.hidden)return Promise.resolve(false)
    return new Promise(resolve=>{
      const task=active={end}
      let source,timer=setTimeout(()=>end(false),5800)
      function end(complete){
        if(active!==task)return
        active=null
        clearTimeout(timer)
        if(source){
          source.onended=null
          try{source.stop()}catch{}
          source.disconnect()
        }
        player.onended=player.onerror=player.onplaying=null
        player.pause()
        delete player.dataset.playing
        resolve(complete)
      }
      const rate=prefs.slow ? 0.85 : 1
      function started(){
        if(active!==task||player.dataset.playing===key)return
        player.dataset.playing=key
        onStart?.()
      }
      function media(){
        if(active!==task)return
        player.src='data:audio/mpeg;base64,'+data
        player.defaultPlaybackRate=rate
        player.playbackRate=rate
        player.preservesPitch=true
        player.onplaying=started
        player.onended=()=>end(true)
        player.onerror=()=>end(false)
        player.play().catch(()=>end(false))
      }
      try{
        // A media element stretches slow speech without pitching the voice down.
        if(prefs.slow)return media()
        const ctx=ready()
        if(!ctx)return media()
        if(!buffers.has(key)){
          const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
          buffers.set(key,new Promise((yes,no)=>ctx.decodeAudioData(bytes.buffer,yes,no)))
        }
        buffers.get(key).then(buffer=>{
          if(active!==task)return
          if(ctx.state!=='running')return media()
          source=ctx.createBufferSource()
          source.buffer=buffer
          source.playbackRate.value=rate
          source.connect(ctx.destination)
          source.onended=()=>end(true)
          source.start()
          started()
        }).catch(media)
      }catch{media()}
    })
  }
  return {stop,speak,pop}
}
