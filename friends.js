'use strict'
// Pair either end first. A cord is attached to the toys, so rotation never moves a match.
window.islandGames[13] = function playFriends(api) {
  const size = api.level + 2
  function shuffle(items) {
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[items[i],items[j]]=[items[j],items[i]]
    }
    return items
  }
  const review=shuffle([...'bpmf'])
  const extra=shuffle([...'mftnl'])
  const groups=[
    ['bp','mf'],
    ['dt'+review[0],'nl'+review[1]],
    ['bdp'+extra[0],extra.slice(1)]
  ][api.level]
  const total=size*groups.length
  const animalIds=shuffle([2,3,4,5,6,7,8,9,10,11])
  const animalDeck=[1,0,...animalIds]
  const colors=[['#1073cc','#50c9ff'],['#cb4260','#ff7797'],['#7530ae','#c08aff'],['#086f69','#38dbae']]
  const tick='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 16l6 6 12-13" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const game=document.createElement('div')
  game.className='friends'
  game.setAttribute('role','group')
  game.style.setProperty('--pairs',size)
  game.innerHTML=`
    <svg class="friend-cords" aria-hidden="true" width="100%" height="100%"></svg>
    <div class="friend-zoo" role="group" aria-label="小动物的声母"></div>
    <div class="friend-box" role="group" aria-label="声母方块"></div>`
  const [cords,zoo,box]=game.children
  const pairs=[]
  let number=0, score=0, locked=false, picked=null, hint=null, pointer=null
  api.root.append(game)

  function createButton(letter,animal) {
    const button=document.createElement('button')
    const toy=animal!==undefined
    button.className=toy?'friend-animal':'friend-block'
    button.dataset.letter=letter
    button.setAttribute('aria-pressed','false')
    button.setAttribute('aria-label',(toy?api.names[animal]+'举着':'方块上是')+'声母 '+letter)
    button.innerHTML=`
      <span class="friend-port"></span>
      <span class="friend-toy">
        ${toy?'<span class="friend-face"><canvas width="360" height="360"></canvas></span>':''}
        <span class="friend-cube"><b>${letter}</b></span>
        <span class="friend-tick">${tick}</span>
      </span>`
    if(toy)api.drawAnimal(button.querySelector('canvas'),animal)
    return button
  }

  function deal() {
    locked=false
    pairs.length=0
    picked=hint=pointer=null
    game.dataset.set=number+1
    game.setAttribute('aria-label','第'+(number+1)+'组')
    const letters=shuffle([...groups[number]])
    const blocks=shuffle(letters.slice())
    if((size>2 || number===0) && blocks.join('')===letters.join(''))blocks.push(blocks.shift())
    const animals=shuffle(animalDeck.slice(size*number,size*(number+1)))
    zoo.replaceChildren(...letters.map((letter,i)=>createButton(letter,animals[i])))
    box.replaceChildren(...blocks.map(letter=>createButton(letter)))
    redraw()
    api.say('点小动物，再找一样的方块。','intro13')
  }

  function redraw() {
    const bounds=game.getBoundingClientRect()
    const unit=parseFloat(getComputedStyle(game).fontSize)
    const across=getComputedStyle(game).flexDirection==='row'
    function port(button) {
      const r=button.firstElementChild.getBoundingClientRect()
      return [r.left+r.width/2-bounds.left,r.top+r.height/2-bounds.top]
    }
    function cord(from,to,ink,light,dashed=false) {
      const [x,y]=port(from)
      const [u,v]=to instanceof HTMLElement ? port(to) : [to.x-bounds.left,to.y-bounds.top]
      const mx=(x+u)/2,my=(y+v)/2
      const d='M'+x+' '+y+'C'+(across?[mx,y,mx,v]:[x,my,u,my]).join(' ')+' '+u+' '+v
      const draw=(color,w)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w*unit+'"/>'
      return dashed?'<path d="'+d+'" stroke="#ff8c2e" stroke-width="'+unit*1.55+'" stroke-dasharray="'+unit*1.8+' '+unit*2.45+'"/>':
        draw('#fff8d9',3.5)+draw(ink,2.8)+draw(light,1.7)
    }
    let paths=pairs.map(([a,b],i)=>cord(a,b,...colors[i])).join('')
    if(hint)paths+=cord(...hint,null,null,true)
    if(pointer?.drag)paths+=cord(pointer.button,pointer,'#df7815','#ffdf28')
    cords.innerHTML=paths
  }

  function select(button) {
    if(picked!==button){
      picked?.setAttribute('aria-pressed','false')
      picked=button
      picked.setAttribute('aria-pressed','true')
    }
    button.classList.remove('try-other')
    const letter=button.dataset.letter
    if(hint && hint[0].dataset.letter!==letter)clearHint()
    api.say('找一找，另一个 '+letter+' 在哪里？','py_'+letter)
  }
  function clearHint() {
    if(!hint)return
    hint.forEach(b=>b.classList.remove('is-hint'))
    hint=null
    redraw()
  }

  function choose(button) {
    if(locked||!game.contains(button)||button.disabled)return
    if(!picked||picked.parentElement===button.parentElement)return select(button)
    if(picked.dataset.letter!==button.dataset.letter){
      button.classList.add('try-other')
      api.later(()=>button.classList.remove('try-other'),390)
      api.say('再找一找 '+picked.dataset.letter+' 吧！','pyTry')
      return
    }
    const pair=picked.parentElement===zoo?[picked,button]:[button,picked]
    const hadFocus=pair.includes(document.activeElement)
    for(const b of pair){
      b.classList.remove('try-other','is-hint')
      b.disabled=true
      b.setAttribute('aria-pressed','false')
      b.style.setProperty('--cord',colors[pairs.length][0])
    }
    pairs.push(pair)
    picked=hint=null
    redraw()
    api.pop(true)
    api.progress(++score,total)
    api.say('找对啦！两个 '+button.dataset.letter+' 是好朋友。','pyYes')
    if(pairs.length===size){
      locked=true
      api.later(()=>{
        if(score===total)api.win('帮小动物找到了 '+total+' 对声母朋友！')
        else {
          number++
          deal()
          if(hadFocus)zoo.firstChild.focus({preventScroll:true})
        }
      },1100)
    }else if(hadFocus)zoo.querySelector('button:enabled').focus({preventScroll:true})
  }
  api.hint(()=>{
    if(locked||pointer?.drag)return
    clearHint()
    game.querySelectorAll('.try-other').forEach(b=>b.classList.remove('try-other'))
    const letter=(picked||zoo.querySelector('button:enabled')).dataset.letter
    hint=[zoo,box].map(side=>side.querySelector('[data-letter="'+letter+'"]'))
    for(const b of hint)b.classList.add('is-hint')
    redraw()
    api.say('找找发光的 '+letter+'。','py_'+letter)
  })

  // A primary pointer may tap a toy or carry a cord across to its friend.
  // The compatibility click after a touch must not score a second time.
  game.onpointerdown=e=>{
    const button=e.target.closest('button')
    if(pointer||locked||!e.isPrimary||e.button!==0||!button||button.disabled)return
    e.preventDefault()
    pointer={button,id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
    button.setPointerCapture(e.pointerId)
  }
  game.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return
    if(!pointer.drag){
      if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<12)return
      pointer.drag=true
      select(pointer.button)
    }
    pointer.x=e.clientX
    pointer.y=e.clientY
    redraw()
  }
  game.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return
    const {button,drag}=pointer
    pointer=null
    if(drag)redraw()
    const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')
    if(!drag&&end===button)choose(button)
    if(drag&&end&&end!==button&&game.contains(end))choose(end)
  }
  game.onlostpointercapture=game.onpointercancel=e=>{
    if(pointer?.id!==e.pointerId)return
    pointer=null
    redraw()
  }
  game.onclick=e=>{
    const button=e.target.closest('button')
    if(button&&(e.detail===0||!window.PointerEvent)&&!pointer)choose(button)
  }
  api.progress(0,total)
  deal()
  const observer=new ResizeObserver(redraw)
  observer.observe(game)
  return ()=>observer.disconnect()
}
