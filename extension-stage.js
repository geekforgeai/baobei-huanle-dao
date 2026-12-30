'use strict'
// This small client executes inside the sandbox, before the game's own scripts.
// A fresh MessagePort belongs to just one round. Never send a save file to a game.
;(()=>{
  function client(){
    let port,setup,options,hint,onSound,onPause,started=false
    const send=(type,data={})=>port?.postMessage({type,...data})
    async function start(){
      if(!port||!setup||started)return
      started=true
      try{
        // Keep startup hints and progress in order. A rejected setup must not
        // mark a game as played, briefly show a broken frame or award a star.
        let pending=[]
        const notify=(type,data)=>pending?pending.push([type,data]):send(type,data)
        await setup({
          level:options.level,
          motion:()=>options.motion,
          sound:()=>options.sound,
          voice:()=>options.voice,
          onSound(fn){onSound=fn;fn(options.sound)},
          onPause(fn){onPause=fn;fn(options.paused)},
          hint(fn){hint=fn;notify('hint')},
          progress(done,total){notify('progress',{done,total})},
          say(text){notify('say',{text})},
          pop(){notify('pop')},
          win(text){notify('win',{text})}
        })
        send('ready')
        for(const [type,data] of pending)send(type,data)
        pending=null
      }catch{send('error')}
    }
    window.islandGame=Object.freeze({start(fn){
      if(typeof fn==='function'&&!setup){setup=fn;start()}
    }})
    window.addEventListener('message',e=>{
      if(e.source!==parent||port||e.data?.type!=='island:init:1'||e.ports.length!==1)return
      port=e.ports[0]
      options=e.data
      port.onmessage=({data})=>{
        if(data.type==='hint')hint?.()
        if(data.type==='options'){
          const before=options
          options=data
          if(before.sound!==options.sound)onSound?.(options.sound)
          if(before.paused!==options.paused)onPause?.(options.paused)
        }
      }
      start()
    })
    window.addEventListener('error',()=>send('error'))
    window.addEventListener('unhandledrejection',()=>send('error'))
    window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();send('back')}})
  }
  // Only the reviewed, self-contained HTML can run. It gets no same-origin
  // privileges, top navigation, forms, pop-ups or external resource requests.
  const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'"
  const prefix='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">'+
    '<style>html,body{margin:0;width:100%;height:100%;touch-action:manipulation}</style>'+
    '<script>('+client.toString()+')()<'+'/script>'

  window.playIslandExtension=function playIslandExtension(api,game,prefs,download){
    const root=api.root
    let current=null,disposed=false
    function options(){
      return {level:api.level,motion:prefs.motion,sound:prefs.sound,voice:prefs.voice&&prefs.sound,paused:document.hidden}
    }
    function changed(){current?.port?.postMessage({type:'options',...options()})}
    function cancel(){
      const previous=current
      current=null
      if(!previous)return
      clearTimeout(previous.timer)
      previous.controller.abort()
      previous.port?.close()
      previous.frame?.remove()
      api.hint(null)
    }
    function status(message){
      const panel=document.createElement('div')
      panel.className='extra-status'
      panel.setAttribute('role','status')
      panel.textContent=message
      root.replaceChildren(panel)
      return panel
    }
    async function launch(){
      if(disposed)return
      cancel()
      const run=current={controller:new AbortController(),ready:false}
      function failed(){
        if(current!==run)return
        cancel()
        const panel=status('这次没打开，可以再试一次。')
        const retry=document.createElement('button')
        retry.type='button';retry.className='lozenge go'
        retry.dataset.extraRetry='';retry.textContent='再试一次'
        retry.onclick=launch
        panel.append(retry)
        api.say('也可以点左上角，换个游戏。')
      }
      status('正在打开游戏…')
      api.say('稍等一下哦。')
      try{
        const html=await download(game.url,'game',24*1024*1024,run.controller)
        if(current!==run)return
        const frame=run.frame=document.createElement('iframe')
        frame.className='extra-stage'
        frame.title=game.name
        frame.setAttribute('sandbox','allow-scripts')
        frame.referrerPolicy='no-referrer'
        frame.style.visibility='hidden'
        const {port1,port2}=new MessageChannel()
        run.port=port1
        run.timer=setTimeout(failed,6500)
        let attached=false
        frame.onload=()=>{
          if(current!==run)return
          if(attached)return failed()
          attached=true
          // A scripts-only srcdoc frame has an opaque origin. Transfer the
          // channel directly to its WindowProxy, never accept global replies.
          frame.contentWindow.postMessage({type:'island:init:1',...options()},'*',[port2])
        }
        frame.onerror=failed
        port1.onmessage=({data})=>{
          if(current!==run||!data||typeof data!=='object')return
          if(data.type==='error')return failed()
          if(data.type==='ready'&&!run.ready){
            run.ready=true
            api.started()
            clearTimeout(run.timer)
            root.querySelector('.extra-status')?.remove()
            frame.style.visibility=''
            api.say(game.rule)
            return
          }
          if(!run.ready)return
          const line=typeof data.text==='string'?data.text.trim().slice(0,96):''
          switch(data.type){
            case 'say': if(line)api.say(line);break
            case 'pop': api.pop();break
            case 'hint': api.hint(()=>port1.postMessage({type:'hint'}));break
            case 'progress': {
              const {done,total}=data
              if(Number.isInteger(done)&&Number.isInteger(total)&&total>0&&total<=9999&&done>=0&&done<=total)
                api.progress(done,total)
              break
            }
            case 'back': api.leave();break
            case 'win':
              cancel()
              api.win(line||'这一关完成啦！')
              break
          }
        }
        frame.srcdoc=prefix+html
        root.append(frame)
      }catch{failed()}
    }
    api.onSound(changed)
    document.addEventListener('visibilitychange',changed)
    launch()
    return ()=>{
      disposed=true
      document.removeEventListener('visibilitychange',changed)
      cancel()
    }
  }
})()
