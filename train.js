'use strict'
window.islandGames[14]=function playTrain(api){
  const total=4+api.level
  const game=document.createElement('div')
  game.className='train-game'
  game.dataset.size=api.level+2
  api.root.append(game)

  // Keep the two wagons in reading order. Reuse the same engine and track on each trip.
  function trainArt(){
    const colors={
      blue:['#baefff','#4fc4ff','#1484f1','#0758bd','#043c84'],
      red:['#ffc29d','#ff7564','#ff473e','#e92420','#951114'],
      sun:['#fffed9','#fff576','#ffcf13','#ffa300','#da6500'],
      mint:['#beffed','#4eeecb','#18c5b3','#00a495','#047578'],
      wood:['#ffdf92','#ffbc68','#eb8842','#c35e1d','#873509'],
      rail:['#fffbcb','#ffdf94','#ffa74e','#ce6426','#a0421a'],
      bear:['#ffcc82','#f59a4a','#ba541e'],
      white:['#fff','#fffdf7','#e2d8c6'],
      light:['#fff','#fffea1','#ffce1e']
    }
    function paint(name){
      const stops=colors[name]
      const radial=['bear','white','light'].includes(name)
      const type=radial?'radialGradient':'linearGradient'
      const axis=radial?'fx="32%" fy="20%" cx="46%" cy="42%" r="65%"':'x2="0" y2="1"'
      return `<${type} id="tr-${name}" ${axis}>${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</${type}>`
    }
    function wheel(x,y,r){
      return `<g transform="translate(${x} ${y}) scale(${r/40})">
        <circle cx="-7" cy="1" r="40" fill="#79221a"/>
        <circle r="40" fill="url(#tr-red)" stroke="#b62c1e" stroke-width="2"/>
        <circle cy="1" r="29" fill="#b41113"/>
        <circle cy="4" r="26" fill="url(#tr-red)"/>
        <g class="train-spokes">
          <path d="M-22 0h44M0-22v44" fill="none" stroke="#cb1f1c" stroke-width="7" stroke-linecap="round"/>
          <circle cy="2" r="17" fill="#b8330b"/>
          <circle r="15" fill="url(#tr-sun)"/>
          <path d="M-9-6q2-4 8-5" fill="none" stroke="#fffad4" stroke-width="4" stroke-linecap="round"/>
        </g>
        <path d="M-31-14q6-16 26-20" fill="none" stroke="#ffc2a9" stroke-width="3" stroke-linecap="round"/>
      </g>`
    }
    function carriage(x,color,edge){
      return `<g transform="translate(${x} 0)">
        <rect x="9" y="197" width="251" height="37" rx="13" fill="#733621"/>
        <rect x="20" y="208" width="221" height="23" rx="9" fill="url(#tr-wood)"/>
        <rect x="5" y="57" width="260" height="166" rx="29" fill="url(#tr-${color})" stroke="${edge}" stroke-width="3"/>
        <rect y="43" width="270" height="35" rx="15" fill="url(#tr-${color})" stroke="${edge}" stroke-width="2"/>
        <path d="M17 49H250" stroke="white" stroke-width="5" stroke-linecap="round" opacity=".7"/>
        <path d="M16 85v108q0 10 10 12" stroke="#fff" stroke-width="6" fill="none" opacity=".36" stroke-linecap="round"/>
        <path d="M254 83v104q0 23-15 23" stroke="${edge}" stroke-width="9" fill="none" opacity=".35" stroke-linecap="round"/>
        ${wheel(65,235,33)}${wheel(209,235,33)}
      </g>`
    }
    function puff(x,y,r,delay){
      return `<g transform="translate(${x} ${y}) scale(${r/16})">
        <g class="train-puff" fill="url(#tr-white)" style="animation-delay:${delay}s">
          <circle cx="-12" cy="3" r="11"/><circle cx="12" r="14"/><circle cy="-4" r="16"/>
        </g></g>`
    }
    return `<svg aria-hidden="true" viewBox="0 0 1000 298" class="train-model">
      <defs>
        ${Object.keys(colors).map(paint).join('')}
        <pattern id="tr-sleepers" patternUnits="userSpaceOnUse" width="70" height="32" y="263">
          <rect x="10" width="43" height="32" rx="7" fill="#854016"/>
          <rect x="10" width="43" height="25" rx="7" fill="url(#tr-wood)"/>
          <path d="M16 20h30" stroke="#f8be73" stroke-width="3" stroke-linecap="round"/>
        </pattern>
      </defs>
      <g class="train-track">
        <rect x="-100" y="263" width="1200" height="32" fill="url(#tr-sleepers)"/>
        <rect x="-100" y="265" width="1200" height="17" rx="8" fill="url(#tr-rail)"/>
      </g>
      <g>
        <path d="M284 193H976" stroke="#673525" stroke-width="23" stroke-linecap="round"/>
        <path d="M284 189H976" stroke="#ca8056" stroke-width="6" stroke-linecap="round"/>
        ${carriage(380,'mint','#087779')}${carriage(700,'sun','#e37905')}
        <rect x="171" y="45" width="170" height="177" rx="15" fill="url(#tr-blue)" stroke="#194b9a" stroke-width="3"/>
        <rect x="188" y="48" width="137" height="131" rx="24" fill="#092f6d"/>
        <rect x="197" y="58" width="126" height="114" rx="20" fill="#22354c"/>
        <path d="M158 43C166 0 314-13 351 38Q363 64 337 59C280 33 228 42 177 60Q151 66 158 43" fill="url(#tr-red)" stroke="#bd2b1d" stroke-width="3"/>
        <path d="M175 31C195 14 266 1 314 22" fill="none" stroke="#ffecdc" stroke-width="5" stroke-linecap="round" opacity=".8"/>
        <g>
          <ellipse cx="257" cy="160" rx="52" ry="29" fill="url(#tr-bear)"/>
          <path d="M221 145Q256 169 291 144M269 156l-5 17" stroke="url(#tr-red)" stroke-width="16" stroke-linecap="round" fill="none"/>
          <g class="train-bear">
            <circle cx="217" cy="71" r="21" fill="url(#tr-bear)"/><circle cx="299" cy="69" r="21" fill="url(#tr-bear)"/>
            <circle cx="217" cy="71" r="11" fill="#b65b23"/><circle cx="299" cy="69" r="11" fill="#b65b23"/>
            <ellipse cx="257" cy="103" rx="57" ry="49" fill="url(#tr-bear)"/>
            <g fill="#ff7970" opacity=".8"><ellipse cx="218" cy="112" rx="9" ry="6"/><ellipse cx="291" cy="112" rx="9" ry="6"/></g>
            <path d="M225 100q5-12 13-2m30-1q6-10 13 1" fill="none" stroke="#442311" stroke-width="5" stroke-linecap="round"/>
            <ellipse cx="253" cy="119" rx="23" ry="22" fill="#ffe4b3"/>
            <path d="M240 116Q249 119 253 114Q257 119 266 116Q264 134 253 134Q242 134 240 116" fill="#652616"/>
            <ellipse cx="253" cy="130" rx="8" ry="5" fill="#fa6b61"/>
            <path d="M245 106Q253 102 261 106Q261 112 253 114Q245 112 245 106" fill="#412518"/>
            <ellipse cx="250" cy="106" rx="3" ry="1.5" fill="#fff7d0"/>
          </g>
          <g class="train-paw">
            <path d="M291 159Q308 158 326 132" fill="none" stroke="url(#tr-bear)" stroke-width="30" stroke-linecap="round"/>
            <circle cx="325" cy="130" r="17" fill="#ffe1b2"/>
            <circle cx="325" cy="135" r="6" fill="#ed925d"/>
            <path d="M317 126v0m6-5v0m8 2v0" fill="none" stroke="#ed925d" stroke-width="6" stroke-linecap="round"/>
          </g>
        </g>
        <rect x="65" y="194" width="282" height="34" rx="15" fill="url(#tr-blue)"/>
        <rect x="66" y="207" width="269" height="21" rx="11" fill="url(#tr-sun)"/>
        <rect x="44" y="113" width="164" height="99" rx="47" fill="url(#tr-blue)" stroke="#1052aa" stroke-width="2"/>
        <path d="M138 113C164 113 179 205 145 212" fill="none" stroke="url(#tr-sun)" stroke-width="13"/>
        <path d="M81 120l-7-46h57l-8 46Q101 127 81 120" fill="url(#tr-blue)" stroke="#1955a7" stroke-width="2"/>
        <rect x="68" y="64" width="69" height="23" rx="9" fill="url(#tr-sun)"/>
        <ellipse cx="102" cy="68" rx="23" ry="4" fill="#b2621e"/>
        ${puff(102,42,11,0)}${puff(146,16,13,-1.4)}
        <ellipse cx="72" cy="165" rx="46" ry="48" fill="url(#tr-sun)" stroke="#cf6d06" stroke-width="2"/>
        <ellipse cx="65" cy="164" rx="32" ry="36" fill="#ed9700"/>
        <ellipse class="train-lamp" cx="64" cy="165" rx="28" ry="31" fill="url(#tr-light)"/>
        <ellipse cx="62" cy="164" rx="17" ry="20" fill="#fffff8"/>
        <path d="M37 211Q42 203 63 204H117Q129 204 130 216L136 252Q137 264 125 264H20Q7 264 13 251Z" fill="url(#tr-red)" stroke="#ab2817" stroke-width="3"/>
        <path d="M41 249l15-29m13 30 8-29m22 28 2-28" fill="none" stroke="#b62820" stroke-width="9" stroke-linecap="round"/>
        ${wheel(177,230,38)}${wheel(289,228,40)}
      </g>
    </svg>`
  }

  game.innerHTML=`<button class="train-listen"><span class="train-ear"></span><span class="train-name"></span><span class="train-word"></span></button>
    <div class="train-toy">
      ${trainArt()}
      <div class="train-panel"></div><div class="train-plus" aria-hidden="true">+</div><div class="train-panel"></div>
    </div>
    <div class="train-tray" role="group" aria-label="选字母上车"></div>`
  const listen=game.querySelector('.train-listen')
  const name=game.querySelector('.train-name')
  const word=game.querySelector('.train-word')
  const panels=[...game.querySelectorAll('.train-panel')]
  const tray=game.querySelector('.train-tray')
  const parts=['bpmfdtnl','aoiu']
  const letter=c=>c==='a'?'ɑ':c
  const tones={
    '\u0304':'M3 10H35','\u0301':'M8 16L30 4',
    '\u030c':'M4 4L19 16L34 4','\u0300':'M8 4L30 16'
  }
  function syllable({key,label}){
    const mark=tones[label.normalize('NFD').slice(-1)]
    const vowel=key[1]==='i'&&mark?'ı':letter(key[1])
    const accent=mark?`<svg viewBox="0 0 38 20"><path d="${mark}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''
    return `<span>${key[0]}</span><span>${accent}${vowel}</span>`
  }

  function shuffle(values){
    const items=Array.from(values)
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1)), saved=items[i]
      items[i]=items[j]
      items[j]=saved
    }
    return items
  }
  // Prefer new letters on each trip, including both missing positions in challenge mode.
  const words=shuffle(window.trainWords)
  const used=new Set()
  const start=Math.floor(Math.random()*2)
  const deck=Array.from({length:total},(_,i)=>{
    const missing=api.level===2?(i+start)%2:1-api.level
    let index=words.findIndex(w=>!used.has(w.key[missing]))
    if(index<0)index=0
    const [item]=words.splice(index,1)
    const target=item.key[missing]
    used.add(target)
    const others=shuffle(parts[missing].replace(target,'')).slice(0,api.level+1)
    return {...item,target,missing,choices:shuffle([target,...others])}
  })

  let step=0, current, locked=false, pointer=null, audible
  function prompt(){
    if(locked)return
    api.say('给小火车补上字母吧！','train_'+current.key)
  }
  function sound(enabled){
    audible=enabled
    listen.querySelector('.train-ear').innerHTML=api.icon(audible?'audio':'mute')
    listen.disabled=!audible||locked
  }
  function deal(){
    locked=false
    current=deck[step]
    const {key,label,target,missing,choices}=current
    Object.assign(game.dataset,{step,word:key,target,missing})
    game.classList.remove('is-rolling')
    name.innerHTML=syllable(current)
    word.textContent=current.word
    listen.setAttribute('aria-label','听一听，'+label+'，'+current.word)
    listen.disabled=!audible
    panels.forEach((panel,i)=>{
      panel.className='train-panel'+(missing===i?' train-gap':'')
      panel.dataset.letter=missing===i?'':key[i]
      panel.textContent=missing===i?'?':letter(key[i])
    })
    tray.innerHTML=choices.map(c=>`<button class="train-pick" data-letter="${c}" aria-label="${c}"><span>${letter(c)}</span></button>`).join('')
    prompt()
  }
  function choose(button){
    if(locked||!tray.contains(button))return
    const {target,key,missing}=current
    if(button.dataset.letter!==target){
      button.classList.add('try-other')
      api.later(()=>button.classList.remove('try-other'),460)
      api.say('看看车厢里少了谁？','train_'+key)
      return
    }
    locked=true
    const hadFocus=tray.contains(document.activeElement)
    panels[missing].dataset.letter=target
    panels[missing].textContent=letter(target)
    game.classList.add('is-rolling')
    listen.disabled=true
    button.classList.add('is-right')
    for(const b of tray.children)b.disabled=true
    api.pop(true)
    api.progress(step+1,total)
    api.say('拼对啦，小火车出发！','join_'+key,false)
    api.later(()=>{
      if(++step===total)api.win('帮小熊拼出了 '+total+' 个音节！')
      else{
        deal()
        if(hadFocus)tray.firstChild.focus({preventScroll:true})
      }
    },audible?2650:1800)
  }
  listen.onclick=prompt
  api.hint(()=>{
    if(locked||pointer)return
    tray.querySelector('[data-letter="'+current.target+'"]').classList.add('is-hint')
    api.say('点一下发光的 '+letter(current.target)+'。','train_'+current.key)
  })

  // Carry only a visual copy. Pointer capture stays on the original keyboard button.
  function overGap(e){
    const gap=panels[current.missing].getBoundingClientRect()
    const pad=Math.max(10,gap.height*.18)
    return e.clientX>=gap.left-pad&&e.clientX<=gap.right+pad&&
      e.clientY>=gap.top-pad&&e.clientY<=gap.bottom+pad
  }
  function cancel(){
    if(!pointer)return
    pointer.ghost?.remove()
    pointer.button.classList.remove('is-dragging')
    game.classList.remove('is-over')
    pointer=null
  }
  tray.onpointerdown=e=>{
    const button=e.target.closest('.train-pick')
    if(!button||pointer||locked||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    pointer={button,id:e.pointerId,x:e.clientX,y:e.clientY}
    button.setPointerCapture(e.pointerId)
  }
  tray.onpointermove=e=>{
    if(e.pointerId!==pointer?.id)return
    if(!pointer.ghost){
      if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<11)return
      const ghost=document.createElement('span')
      ghost.className='train-ghost'
      ghost.dataset.letter=pointer.button.dataset.letter
      ghost.setAttribute('aria-hidden','true')
      ghost.textContent=pointer.button.textContent
      game.append(ghost)
      pointer.button.classList.add('is-dragging')
      pointer.ghost=ghost
    }
    const rect=game.getBoundingClientRect()
    pointer.ghost.style.left=(e.clientX-rect.left)+'px'
    pointer.ghost.style.top=(e.clientY-rect.top)+'px'
    game.classList.toggle('is-over',overGap(e))
  }
  tray.onpointerup=e=>{
    if(e.pointerId!==pointer?.id)return
    const {button,ghost}=pointer
    const accept=overGap(e)||(!ghost&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))
    cancel()
    if(accept)choose(button)
  }
  tray.onlostpointercapture=tray.onpointercancel=e=>{
    if(e.pointerId===pointer?.id)cancel()
  }
  tray.onclick=e=>{
    const button=e.target.closest('.train-pick')
    if(button&&(e.detail===0||!window.PointerEvent)&&!pointer)choose(button)
  }
  api.onSound(sound)
  api.progress(0,total)
  deal()
}
