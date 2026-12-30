'use strict'
window.islandGames[17]=function traceLetters(api){
  // All geometry is in notebook coordinates. The two middle rulings are at 136 and 256.
  const shapes={
    a:['M263 155 C234 110 155 145 167 208 C174 260 228 275 263 236','M263 142 V228 Q263 251 287 251'],
    o:['M187 150 C152 180 161 250 219 251 C289 251 290 141 222 141 Q201 141 187 150'],
    e:['M165 193 H273 C273 130 187 122 169 176 C149 234 210 276 265 235'],
    i:['M220 142 V250','M220 90h.2'],
    u:['M169 142 V205 C169 272 244 259 270 222','M270 142V250'],
    v:['M169 142 V205 C169 272 244 259 270 222','M270 142V250','M188 90h.2','M252 90h.2'],
    b:['M172 49 V250','M172 160 C199 122 273 141 273 196 C273 253 208 268 172 234'],
    p:['M172 142 V342','M172 160 C199 122 273 141 273 196 C273 253 208 268 172 234'],
    m:['M126 142V250','M126 169 C154 119 220 138 220 184 V250','M220 169 C248 119 314 138 314 184 V250'],
    f:['M273 68 C241 30 202 52 202 103 V250','M158 150H255'],
    d:['M268 160 C241 122 167 141 167 196 C167 253 232 268 268 234','M268 49 V250'],
    t:['M199 52 V194 Q199 272 270 242','M151 149H257'],
    n:['M167 142 V250','M167 170 C200 118 273 138 273 191 V250'],
    l:['M220 49V250']
  }
  const glyph=k=>k==='v'?'ü':k==='a'?'ɑ':k
  function mixed(letters){
    const out=Array.from(letters)
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[out[i],out[j]]=[out[j],out[i]]
    }
    return out
  }
  const deck=api.level===0?['o','a','e']:api.level===1?['i','u','v',mixed('aoe')[0]]:mixed('bpmfdtnl').slice(0,5)
  const game=document.createElement('div')
  game.className='trace-game'
  api.root.append(game)

  function helper(){
    const colors={
      fur:['#ffd48b','#f89539','#bc4719'],
      tail:['#ffbf68','#db6b20','#a8390e'],
      cream:['#fffdf2','#ffebab','#f6b565'],
      nose:['#825039','#47211f','#291314'],
      pink:['#ffba95','#fa827b','#cc4c49']
    }
    const fill=k=>'url(#trace-'+k+')'
    const paint=Object.entries(colors).map(([id,c])=>`<radialGradient id="trace-${id}" cx=".37" cy=".25" r=".79">
      <stop stop-color="${c[0]}"/><stop offset=".67" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')
    return `<svg class="trace-friend" viewBox="0 0 300 242" aria-hidden="true">
      <defs>${paint}</defs>
      <ellipse cx="153" cy="223" rx="123" ry="14" fill="#487007" opacity=".26"/>
      <path d="M134 215C36 247 9 177 19 128C28 88 13 71 8 56Q53 57 71 102C71 54 39 37 49 33C116 27 135 91 114 152Q105 185 134 215Z" fill="${fill('tail')}" stroke="#c75a1f" stroke-width="2"/>
      <path d="M20 75C72 128 8 183 91 215C35 178 95 128 20 75" fill="#ffe79d"/>
      <rect x="85" y="120" width="116" height="102" rx="49" fill="${fill('fur')}"/>
      <ellipse cx="150" cy="188" rx="39" ry="34" fill="${fill('cream')}"/>
      <ellipse cx="107" cy="217" rx="26" ry="13" fill="${fill('tail')}"/>
      <ellipse cx="177" cy="217" rx="24" ry="13" fill="${fill('tail')}"/>
      <g class="trace-face">
      ${[86,197].map(x=>`<ellipse cx="${x}" cy="44" rx="24" ry="36" transform="rotate(${x<90?-27:27} ${x} 44)" fill="${fill('tail')}"/>
        <ellipse cx="${x}" cy="44" rx="14" ry="24" transform="rotate(${x<90?-27:27} ${x} 44)" fill="${fill('pink')}"/>`).join('')}
      <path d="M125 40Q126 23 108 10Q140 7 148 27Q146 17 156 10Q165 31 155 40" fill="${fill('fur')}"/>
      <path d="M58 113C58 3 223 3 224 105C251 177 49 202 58 113" fill="${fill('fur')}" stroke="#ce591c" stroke-width="2"/>
      <path d="M57 117C68 82 98 104 130 115Q145 108 163 113C200 99 221 92 225 119C221 186 60 185 57 117" fill="${fill('cream')}"/>
      ${[109,188].map(x=>`<ellipse cx="${x}" cy="93" rx="11" ry="14" fill="${fill('nose')}"/>
        <circle cx="${x-3}" cy="88" r="4.2" fill="#fff"/>
        <path d="M${x-7} 70q6-7 14-2" stroke="#ae4b15" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="${x+(x<130?-16:14)}" cy="121" rx="13" ry="8" fill="#ff9675"/>`).join('')}
      <path d="M131 126Q150 134 169 124Q165 151 149 150Q137 149 131 126" fill="#8f2e1a"/>
      <path d="M140 145Q149 138 160 145Q149 156 140 145Z" fill="#ff8882"/>
      <rect x="142" y="129" width="15" height="9" rx="3" fill="white"/>
      <ellipse cx="150" cy="112" rx="12" ry="8.4" fill="${fill('nose')}"/>
      <ellipse cx="148" cy="109" rx="4" ry="2" fill="#ffefd9"/>
      </g>
      <g transform="rotate(23 233 143)">
        <path d="M215 184H251L233 229Z" fill="#ffdda2" stroke="#d78f53" stroke-width="2"/>
        <path d="M226 211H240L233 229Z" fill="#213961"/>
        <rect x="215" y="43" width="36" height="145" rx="3" fill="#f18a17" stroke="#bd5b0a" stroke-width="2"/>
        <path d="M217 55H231V185H217" fill="#fff68a"/><path d="M230 55H243V185H230" fill="#ffcb17"/>
        <rect x="215" y="17" width="36" height="42" rx="13" fill="${fill('pink')}"/>
        <rect x="212" y="44" width="42" height="17" rx="5" fill="#188cca" stroke="#11669c" stroke-width="2"/>
        <path d="M217 49H245" stroke="#aafcff" stroke-width="4" stroke-linecap="round"/>
      </g>
      <ellipse cx="218" cy="178" rx="18" ry="14" fill="${fill('fur')}"/>
      <ellipse cx="107" cy="180" rx="23" ry="14" transform="rotate(29 107 180)" fill="${fill('fur')}"/>
    </svg>`
  }
  const star='<path d="M0-19L6-7L19-5L10 5L12 18L0 12L-12 18L-10 5L-19-5L-6-7Z" stroke-linejoin="round"/>'
  game.innerHTML=`
    <div class="trace-side">
      <button class="trace-listen"><span></span><b></b></button>
      ${helper()}
      <div class="trace-count"></div>
    </div>
    <div class="trace-pad">
      <div class="trace-paper">
        <i class="trace-margin"></i>
        <div class="trace-coils" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
        <svg class="trace-sheet" viewBox="0 0 440 392" aria-label="拼音四线格" role="img">
          <g fill="none" stroke-width="2.4">
            ${[16,136,256,376].map((y,i)=>`<path d="M-200 ${y}H640" stroke="${i===0||i===3?'#ed9391':'#7cc2e6'}"/>`).join('')}
          </g>
          <g class="trace-model" stroke-linecap="round" fill="none"></g>
          <g class="trace-routes" stroke-linecap="round" stroke-linejoin="round" fill="none"></g>
          <g class="trace-marker">
            <circle r="20" cy="2.3" fill="#098151"/>
            <circle r="19" fill="#13bc72" stroke="white" stroke-width="3"/>
            <path d="M-10-10Q-5-15 2-14" stroke="white" opacity=".64" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            <path class="trace-direction" d="M-5-7L5 0L-5 7" stroke-linejoin="round" stroke-linecap="round" stroke-width="5" fill="none" stroke="white"/>
          </g>
          <g class="trace-spark" fill="#ffd31d" stroke="#f58315" stroke-width="2.8">${star}</g>
        </svg>
        <button class="trace-wipe" aria-label="擦掉这个字母，重新描">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <g transform="rotate(34 23 23)">
              <rect x="11" y="4" width="24" height="37" rx="6" fill="#ff8f95" stroke="#de576e" stroke-width="2"/>
              <path d="M11 23H35V9Q35 4 29 4H17Q11 4 11 9Z" fill="#43b8ed" stroke="#167eb1" stroke-width="2"/>
              <path d="M16 10H28" stroke="#c3f6ff" stroke-width="3" stroke-linecap="round"/>
            </g>
            <path d="M24 43H43" stroke="#536589" stroke-width="3.4" stroke-linecap="round"/>
          </svg>重描
        </button>
      </div>
    </div>`
  const get=s=>game.querySelector('.trace-'+s)
  const sheet=get('sheet'),routes=get('routes'),marker=get('marker'),arrow=get('direction')
  const spark=get('spark'),listen=get('listen'),wipe=get('wipe'),count=get('count')
  let step=0,stroke=0,letter,rows=[],current,index=0,pointer=null,origin=null,locked=false,audible=false,frame=0
  const position=(el,p)=>el.setAttribute('transform','translate('+p.x+' '+p.y+')')
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const hide=(el,hidden)=>el.style.display=hidden?'none':''
  const clip=()=>'py_'+letter
  function sayLetter(){
    if(!locked)api.say(current.dot?'点一下绿点。':'从绿点开始描吧！',clip())
  }
  function sound(enabled){
    audible=enabled
    listen.firstElementChild.innerHTML=api.icon(enabled?'audio':'mute')
    listen.disabled=!enabled||locked
  }
  function stopHint(){
    cancelAnimationFrame(frame)
    game.classList.remove('is-hint')
    hide(spark,true)
  }
  function hint(){
    if(locked||pointer!==null)return
    stopHint()
    game.classList.add('is-hint')
    const {path,length,dot}=current
    api.say(dot?'轻点绿色圆点。':'跟着箭头慢慢写。',dot?'traceDot':'traceArrow')
    if(dot||!api.motion())return
    const start=performance.now(),from=length*index/current.last
    function move(now){
      const progress=Math.min(1,((now-start)%2070)/1670)
      position(spark,path.getPointAtLength(from+progress*(length-from)))
      frame=requestAnimationFrame(move)
    }
    hide(spark,false)
    move(start)
  }
  function updateLine(){
    const {samples,last,length,ink,dot}=current
    const point=samples[index],ahead=samples[Math.min(last,index+7)]
    position(marker,point)
    arrow.setAttribute('transform','rotate('+Math.atan2(ahead.y-point.y,ahead.x-point.x)*180/Math.PI+')')
    arrow.setAttribute('d',dot?'M-1 0H1':'M-5-7L5 0L-5 7')
    ink.style.display=index?'':'none'
    ink.setAttribute('stroke-dasharray',(length*index/last)+' '+(length+2))
    wipe.disabled=!index&&!stroke
    game.dataset.progress=String(index)
  }
  function beginStroke(){
    current=rows[stroke]
    current.group.classList.add('current')
    index=0
    game.dataset.stroke=String(stroke)
    count.innerHTML='<span>第 '+(stroke+1)+' 笔</span><div>'+rows.map((r,i)=>'<i class="'+(i<stroke?'filled':i===stroke?'active':'')+'"></i>').join('')+'</div>'
    sheet.setAttribute('aria-label',glyph(letter)+'，第 '+(stroke+1)+' 笔，共 '+rows.length+' 笔')
    updateLine()
  }
  function deal(){
    stopHint()
    stroke=0
    locked=false
    letter=deck[step]
    Object.assign(game.dataset,{letter,step})
    game.classList.remove('is-done')
    hide(marker,false)
    listen.lastElementChild.textContent=glyph(letter)
    listen.setAttribute('aria-label','听一听 '+glyph(letter))
    listen.disabled=!audible
    // Keep future strokes behind the active line, including the crossbars on f and t.
    get('model').innerHTML=shapes[letter].map(d=>
      `<path class="trace-future" d="${d}"/><path class="trace-dots" d="${d}"/>`).join('')
    routes.innerHTML=shapes[letter].map(d=>`<g>
      <path class="trace-guide" d="${d}"/>
      <path class="trace-dots" d="${d}"/>
      <path class="trace-ink" style="display:none" d="${d}"/>
    </g>`).join('')
    rows=[...routes.children].map(group=>{
      const path=group.querySelector('.trace-guide'),ink=group.querySelector('.trace-ink')
      const length=path.getTotalLength(),last=Math.max(1,Math.ceil(length/3))
      const samples=Array.from({length:last+1},(_,i)=>path.getPointAtLength(i*length/last))
      return {group,path,ink,length,last,samples,dot:length<5}
    })
    beginStroke()
    api.progress(step,deck.length)
    sayLetter()
  }
  function release(){
    const id=pointer
    pointer=null
    if(id!==null&&sheet.hasPointerCapture(id))sheet.releasePointerCapture(id)
    game.classList.remove('is-writing')
  }
  function completeStroke(){
    release()
    current.group.classList.remove('current')
    current.ink.removeAttribute('stroke-dasharray')
    current.ink.style.display=''
    if(stroke+1<rows.length){
      stroke++
      beginStroke()
      api.pop()
      api.say(current.dot?'轻点绿点，加个点。':'从绿点描下一笔。',clip())
      return
    }
    locked=true
    hide(marker,true)
    game.classList.add('is-done')
    listen.disabled=wipe.disabled=true
    count.innerHTML=api.icon('star')+'写好啦！'
    api.progress(step+1,deck.length)
    api.pop(true)
    api.say('写好啦，读一读！',clip(),false)
    api.later(()=>{
      if(++step===deck.length)api.win('描好了 '+deck.length+' 个拼音字母！')
      else deal()
    },1460)
  }
  function point(event){
    const xy=sheet.createSVGPoint()
    xy.x=event.clientX;xy.y=event.clientY
    return xy.matrixTransform(sheet.getScreenCTM().inverse())
  }
  // Advance along nearby samples in stroke order. A jump across a loop cannot close it.
  function follow(p){
    const {last,samples,length}=current
    const portion=Math.min(last,index+15)
    let best=index,delta=distance(samples[index],p)
    for(let i=index+1;i<=portion;i++){
      const gap=distance(samples[i],p)
      if(gap<delta){best=i;delta=gap}
    }
    if(best===index||delta>26)return
    index=best
    updateLine()
    if(index>=last*.81&&length*(1-index/last)<18)completeStroke()
  }
  sheet.onpointerdown=e=>{
    if(locked||pointer!==null||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    const p=point(e),at=current.samples[index]
    if(distance(p,at)>33){
      if(index&&distance(p,current.samples[0])<28){index=0;updateLine()}
      else{
        api.say('先找绿色小圆点。','traceDot')
        return
      }
    }
    stopHint()
    if(current.dot){completeStroke();return}
    game.classList.add('is-writing')
    pointer=e.pointerId
    origin=p
    sheet.setPointerCapture(pointer)
  }
  sheet.onpointermove=e=>{
    if(e.pointerId!==pointer)return
    const events=e.getCoalescedEvents?.()
    for(const pt of events?.length?events:[e]){
      if(pointer!==e.pointerId)break
      const p=point(pt)
      if(origin&&distance(origin,p)<4)continue
      origin=null
      follow(p)
    }
  }
  sheet.onpointerup=e=>{
    if(pointer!==e.pointerId)return
    if(!origin)follow(point(e))
    if(pointer===e.pointerId){
      release()
      api.say('从绿点接着描。',clip())
    }
  }
  sheet.onlostpointercapture=sheet.onpointercancel=e=>{
    if(pointer===e.pointerId)release()
  }
  wipe.onclick=()=>{if(!locked&&pointer===null)deal()}
  listen.onclick=sayLetter
  api.hint(hint)
  api.onSound(enabled=>{
    sound(enabled)
    if(enabled&&letter)sayLetter()
  })
  deal()
  return ()=>{release();stopHint()}
}
