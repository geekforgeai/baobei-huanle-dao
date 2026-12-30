'use strict'
// A round owns the board and every delayed action created through api.later.
// Games only implement the rules; the lobby keeps sound and rewards in one place.
window.islandGames = Object.create(null)
window.setupGames = function setupGames(ui) {
  const $ = id => document.getElementById(id)
  const stage = $('play'), board = $('board'), victory = $('victory')
  const levels = ['简单','普通','挑战']
  const icon = ui.icon
  let round = null
  const names = ['熊猫','狐狸','兔子','小鸡','大象','狮子','小猪','青蛙','小熊','长颈鹿','奶牛','小猫']
  // The white space between the twelve illustrations is uneven. Use the
  // original gutter coordinates to preserve the ears, tails and shadows.
  const rows = [0,389,722,1086]
  const columns = [[0,378,740,1074,1448],[0,389,730,1096,1448],[0,372,714,1092,1448]]
  function drawAnimal(canvas, animal) {
    const img = $('animals')
    const row = Math.floor(animal/4), col = animal%4
    const x = columns[row][col], y = rows[row]
    const w = columns[row][col+1]-x, h = rows[row+1]-y
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0,0,canvas.width,canvas.height)
    const scale = canvas.width / Math.max(w,h)
    ctx.drawImage(img, x, y, w, h, (canvas.width-w*scale)/2, (canvas.height-h*scale)/2, w*scale, h*scale)
  }

  function picker(id,selected,read) {
    const options=levels.map((label,i)=>{
      const won=ui.passed(id,i)
      return '<button data-level="'+i+'" aria-pressed="'+(i===selected)+'" aria-label="'+label+(won?'，已通关':'')+'">'+
        (won?icon('star'):'')+label+'</button>'
    })
    return '<div class="levels" role="group" aria-label="难度">'+options.join('')+'</div>'+
      '<div class="start-actions"><button class="lozenge go" id="startGame">'+icon('play')+'开始游戏</button>'+read+'</div>'
  }
  function dispose() {
    if(!round)return
    const old=round
    round=null
    for(const timer of old.timers)clearTimeout(timer)
    try{old.destroy?.()}finally{
      board.replaceChildren()
      ui.quiet()
    }
  }
  const promptButton=$('gamePrompt')
  promptButton.insertAdjacentHTML('afterbegin',icon('audio'))
  function setRepeat(){
    const enabled=!!(round?.line && ui.prefs.sound && ui.prefs.voice)
    promptButton.disabled=!enabled
    promptButton.title=enabled?'再听一次':''
    promptButton.setAttribute('aria-label',(enabled?'再听一次，':'')+$('promptWords').textContent)
  }
  promptButton.onclick=()=>{
    if(round?.line&&!round.won&&!promptButton.disabled)ui.speak(round.line,true)
  }
  function showSound() {
    setRepeat()
    $('gameSound').innerHTML=icon(ui.prefs.sound?'audio':'mute')
    $('gameSound').setAttribute('aria-pressed',String(ui.prefs.sound))
    round?.soundChanged?.(ui.prefs.sound && ui.prefs.voice)
  }
  function finish(session,summary) {
    if(round!==session || session.won)return
    session.won=true
    $('result').textContent=summary
    $('nextBtn').textContent=session.level<2?'下一关':'选游戏'
    $('prize').innerHTML=icon('star')+'<span>'+levels[session.level]+'通关</span>'
    victory.hidden=false
    stage.querySelectorAll('.gamebar,#board').forEach(el=>el.inert=true)
    $('replayBtn').focus({preventScroll:true})
    ui.pop(true)
    if(typeof session.id==='string'){
      ui.speak(ui.extraVoice(session.id)||'bravo')
      return
    }
    const cheers=['win'+session.id,'bravo']
    if(session.id===0||session.id===1)cheers.push('wow')
    ui.speak(session.level===0?cheers[0]:cheers[Math.floor(Math.random()*cheers.length)])
  }
  function launch(id,level,title) {
    dispose()
    const session={id,level,title,timers:new Set(),won:false}
    round=session
    stage.dataset.game=id
    stage.toggleAttribute('data-extension',typeof id==='string')
    stage.dataset.level=level
    $('gameTitle').textContent=title
    $('tier').textContent=levels[level]
    $('promptWords').textContent=''
    $('score').textContent=''
    $('tipBtn').disabled=true
    victory.hidden=true
    showSound()
    stage.querySelectorAll('.gamebar,#board').forEach(el=>el.inert=false)
    if(!stage.open)stage.showModal()
    $('leaveGame').focus({preventScroll:true})
    const api={
      root:board,level,names,drawAnimal,animals:$('animals'),scenes:$('scenes'),adventures:$('adventures'),
      started(){if(round===session)ui.started(id)},
      onSound(fn){session.soundChanged=fn;fn(ui.prefs.sound && ui.prefs.voice)},
      motion:()=>ui.prefs.motion,
      pop:ui.pop,sfx:ui.sfx,icon,quiet:ui.quiet,
      hint(fn){session.hint=fn;$('tipBtn').disabled=!fn},
      leave(){if(round===session)leave()},
      say(message,aloud=false,repeatable=true){
        if(round!==session || session.won)return
        $('promptWords').textContent=message
        // Do not restart a demonstration just before an automatic question change.
        session.line=repeatable&&aloud||null
        setRepeat()
        if(aloud)ui.speak(aloud)
      },
      progress(done,total,award=true){
        if(round!==session)return
        $('score').textContent=done+' / '+total
        // Save the last hit before the celebration delay, even if we leave mid-animation.
        if(award && total>0 && done===total && !session.saved){
          session.saved=true
          ui.completed(id,level)
        }
      },
      later(fn,ms){
        const timer=setTimeout(()=>{
          session.timers.delete(timer)
          if(round===session&&!session.won)fn()
        },ms)
        session.timers.add(timer)
        return timer
      },
      win(summary){
        if(round!==session||session.won)return
        if(typeof id==='string'&&!session.saved){session.saved=true;ui.completed(id,level)}
        finish(session,summary)
      }
    }
    function mount(){
      if(round!==session)return
      session.destroy=window.islandGames[id](api)
      if(typeof id==='number')api.started()
    }
    const images=id===3?[api.scenes,api.adventures]:id===1?[api.scenes]:[0,2,8,10,11,12,13].includes(id)?[api.animals]:[]
    const loading=images.filter(image=>!image.naturalWidth)
    if(!loading.length)mount()
    else {
      api.say('正在打开画册…')
      Promise.all(loading.map(image=>image.decode())).then(mount).catch(()=>{
        if(round===session)api.say('插画没有打开，请重新打开游戏文件。')
      })
    }
  }
  function leave(home=false){
    if(!round)return
    const {id,level}=round
    dispose()
    stage.close()
    if(home)ui.home(home==='island')
    else ui.returnToCard(id,level)
  }
  function replay(){
    if(round)launch(round.id,round.level,round.title)
  }
  $('leaveGame').innerHTML=icon('back')
  $('tipBtn').innerHTML=icon('bulb')+'<span>提示</span>'
  $('againBtn').innerHTML=icon('again')
  $('leaveGame').onclick=()=>leave()
  stage.oncancel=e=>{e.preventDefault();leave()}
  $('gameSound').onclick=()=>{ui.mute();showSound()}
  $('tipBtn').onclick=()=>round?.hint?.()
  $('againBtn').onclick=replay
  $('replayBtn').onclick=replay
  $('nextBtn').onclick=()=>{
    if(round.level<2)launch(round.id,round.level+1,round.title)
    else leave(true)
  }
  $('homeBtn').onclick=()=>leave('island')
  return {picker,launch}
}
