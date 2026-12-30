'use strict'
window.islandGames[10] = function charades(api) {
  const {names,drawAnimal} = api
  const ideas = [
    '抱着竹子，慢慢啃','竖起尖耳朵，甩甩尾巴','双手当长耳朵，蹦一蹦','拍拍小翅膀，啄啄米',
    '手臂当长鼻子，甩一甩','抖抖大鬃毛，张大嘴巴','顶起鼻尖，哼哼两声','蹲一蹲，学它跳',
    '两只熊掌，抱抱大树','伸长脖子，去够树叶','头上顶着角，低头吃草','摸摸小胡子，洗洗脸'
  ]
  const total=api.level+3, size=2*(api.level+1)
  let actor='kid', answer=null, done=0
  const used=new Set()
  const stage=document.createElement('section')
  stage.className='act-stage'
  stage.setAttribute('aria-label','动物小剧场')
  const canopy=`
    <defs>
      <linearGradient id="actVelvet" x2="1" y2=".17">
        <stop stop-color="#9b1843"/><stop offset=".21" stop-color="#f7475d"/>
        <stop offset=".34" stop-color="#ff7980"/><stop offset=".49" stop-color="#ce1a42"/>
        <stop offset=".68" stop-color="#9f1641"/><stop offset=".81" stop-color="#f94a59"/>
        <stop offset="1" stop-color="#ad0c38"/>
      </linearGradient>
      <linearGradient id="actHem" x2="0" y2="1">
        <stop stop-color="#ec842e"/><stop offset=".5" stop-color="#ffea82"/><stop offset="1" stop-color="#f7942f"/>
      </linearGradient>
      <g id="actWing">
        <path d="M0 0H148Q136 218 48 310Q92 380 99 480Q66 502 22 484L0 500Z" fill="url(#actVelvet)" stroke="#721543" stroke-width="6"/>
        <path d="M138 3Q122 234 33 310Q79 386 90 483" fill="none" stroke="#ffc45a" stroke-width="6"/>
        <path d="M31 317Q53 382 52 480M111 0Q93 214 20 301" fill="none" stroke="#801041" stroke-width="9" opacity=".52"/>
        <path d="M0 286Q28 302 59 294L55 314Q21 319 0 305" fill="url(#actHem)" stroke="#c25835" stroke-width="3"/>
        <path d="M50 306Q80 304 96 360" stroke="#ffb749" stroke-width="6" fill="none"/>
        <path d="M85 398Q79 350 95 348Q112 348 113 398Z" fill="url(#actHem)"/>
        <circle cx="96" cy="352" r="10" fill="#ffda6a"/>
        <path d="M-8 -15V55Q142 135 310 -12Z" fill="#aa1c41" stroke="#ffcc5c" stroke-width="7"/>
        <path d="M-8 -15V36Q135 125 290 -12Z" fill="#e9344c"/>
        <path d="M-8 -15V17Q111 100 251 -12Z" fill="#ff6670"/>
        <path d="M-8 -15V6Q114 77 215 -12Z" fill="#d8284d"/>
      </g>
    </defs>
    <use href="#actWing"/><use href="#actWing" transform="translate(1000 0) scale(-1 1)"/>`
  stage.innerHTML=`
    <div class="act-sky" aria-hidden="true"></div><div class="act-floor" aria-hidden="true"></div>
    <svg class="act-curtain" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">${canopy}</svg>
    <div class="act-sparks" aria-hidden="true">
    ${[[19,30,1.1],[80,20,.7],[73,74,.75],[23,62,.57],[17,79,.64],[82,56,1.05],[33,12,.46],[68,39,.53]].map(([x,y,z])=>
      '<i style="left:'+x+'%;top:'+y+'%;font-size:'+z+'em">'+api.icon('star')+'</i>').join('')}
    </div>
    <div class="act-story"></div>`
  const story=stage.querySelector('.act-story')
  api.root.append(stage)
  const mascot=`<svg class="act-mask" viewBox="0 -13 380 288" aria-hidden="true">
    <defs>
      <linearGradient id="actFur" x2=".23" y2="1">
        <stop stop-color="#ffe28b"/><stop offset=".38" stop-color="#ffac3a"/>
        <stop offset=".81" stop-color="#fa6122"/><stop offset="1" stop-color="#c73913"/>
      </linearGradient>
      <linearGradient id="actCream" x2="0" y2="1">
        <stop stop-color="#fff"/><stop offset=".72" stop-color="#fff2d7"/><stop offset="1" stop-color="#ffcb85"/>
      </linearGradient>
      <g id="actEar">
        <path d="M97 127Q65 -14 103 12Q165 49 167 88Z" fill="url(#actFur)" stroke="#ffdc90" stroke-width="6"/>
        <path d="M113 102Q87 8 148 81Z" fill="#bf4c35"/>
        <path d="M113 102Q96 23 148 81Z" fill="#ff9794"/>
      </g>
      <g id="actEye" stroke-linecap="round">
        <path d="M111 129Q132 153 153 129M111 129l-6 1" stroke="#552a36" stroke-width="10" fill="none"/>
        <ellipse cx="114" cy="163" rx="18" ry="10" fill="#ff9190"/>
        <path d="M109 164l3 -4m5 4l3 -4" stroke="#ffd8be" stroke-width="3"/>
        <path d="M127 101q4 -6 13 -6" stroke="#ffe084" stroke-width="8"/>
      </g>
    </defs>
    <g transform="rotate(-7 190 140)">
      <rect x="246" y="147" width="19" height="129" rx="9" transform="rotate(-23 255 208)" stroke="#bb601e" stroke-width="5" fill="#ffca63"/>
      <use href="#actEar"/><use href="#actEar" transform="translate(380 0) scale(-1 1)"/>
      <path d="M72 128C98 20 282 20 308 128Q338 162 282 194Q191 260 98 194Q43 163 72 128" fill="url(#actFur)" stroke="#ffda8a" stroke-width="6"/>
      <path d="M71 139Q147 145 173 177Q190 150 207 177Q235 145 309 139C339 200 179 272 83 180Q66 165 71 139" fill="url(#actCream)"/>
      <use href="#actEye"/><use href="#actEye" transform="translate(380 0) scale(-1 1)"/>
      <path d="M181 81l12 23 9-23M164 85l10 14M217 85l-9 14" fill="none" stroke="#ffe99a" stroke-width="6" stroke-linecap="round"/>
      <path d="M172 187q9 10 18-2 9 12 18 2" stroke="#793639" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M171 170c-3-14 41-14 38 0q-19 29-38 0" fill="#5a303a"/>
      <ellipse cx="184" cy="167" rx="6" ry="3" fill="#fff" opacity=".72"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke="#ffe279" stroke-width="9">
      <path d="M315 41h25l-25 24h25M344 12h16l-16 16h16"/>
    </g>
  </svg>`
  const eye='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="4"/></svg>'
  const swap='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18l-5-5m5 15H3l5 5"/></svg>'
  function shuffle(values){
    for(let i=values.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[values[j],values[i]]=[values[i],values[j]]
    }
    return values
  }
  const role=()=>actor==='kid'?'宝贝':'大人'
  const partner=()=>actor==='kid'?'大人':'宝贝'
  const turn=()=>{actor=actor==='kid'?'adult':'kid'}
  function render(phase,title,html){
    const keyboard=story.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')
    Object.assign(stage.dataset,{phase,actor})
    story.innerHTML='<h3>'+title+'</h3>'+html
    if(keyboard)story.querySelector('button')?.focus({preventScroll:true})
    // Consecutive taps land in the same place when the card is flipped.
    // Leave keyboard navigation and the swap/skip buttons available.
    if(!keyboard && (phase==='secret'||phase==='guess')){
      const fresh=story.querySelectorAll('.act-hide,.act-choice')
      for(const button of fresh)button.disabled=true
      api.later(()=>{for(const button of fresh)button.disabled=false},380)
    }
  }
  function cover(announce=true){
    render('cover',role()+'来演',`
      <div class="act-art">${mascot}<div class="act-ribbon">${partner()}先闭上眼睛哦</div></div>
      <div class="act-actions">
        <button class="lozenge go act-reveal">${eye}偷偷看题</button>
        <button class="lozenge act-swap">${swap}交换角色</button>
      </div>`)
    api.say(role()+'自己看，先别说出来哦！',announce&&(actor==='kid'?'intro10':'adult10'))
    story.querySelector('.act-reveal').onclick=()=>secret(false)
    story.querySelector('.act-swap').onclick=()=>{turn();answer=null;cover()}
  }
  function secret(change){
    if(answer===null||change){
      answer=shuffle(names.map((_,i)=>i).filter(i=>!used.has(i)&&i!==answer))[0]
    }
    render('secret',role()+'演'+names[answer],`
      <div class="act-art">
        <div class="act-secret" data-animal="${answer}"><canvas width="380" height="380" aria-hidden="true"></canvas></div>
        <div class="act-ribbon">${ideas[answer]}</div>
      </div>
      <div class="act-actions">
        <button class="lozenge go act-hide">${api.icon('play')}藏好题卡</button>
        <button class="lozenge act-change">${api.icon('again')}换一题</button>
      </div>`)
    drawAnimal(story.querySelector('canvas'),answer)
    api.say('记住啦？藏好题卡再开始演。','secret10')
    story.querySelector('.act-hide').onclick=guess
    story.querySelector('.act-change').onclick=()=>secret(true)
  }
  function guess(){
    const options=shuffle(names.map((_,i)=>i).filter(i=>i!==answer)).slice(0,size-1)
    options.push(answer)
    render('guess',partner()+'猜一猜',`
      <div class="act-choices" data-count="${size}">
        ${shuffle(options).map(i=>`<button class="act-choice" data-animal="${i}" aria-label="${names[i]}"><canvas width="350" height="350" aria-hidden="true"></canvas><span>${names[i]}</span></button>`).join('')}
      </div>`)
    for(const tile of story.querySelectorAll('.act-choice')){
      drawAnimal(tile.querySelector('canvas'),Number(tile.dataset.animal))
      tile.onclick=()=>choose(tile)
    }
    api.say('看看'+role()+'的动作，点一点它吧！','guess10')
  }
  function choose(tile){
    if(stage.dataset.phase!=='guess')return
    if(+tile.dataset.animal!==answer){
      tile.classList.add('act-retry')
      api.later(()=>tile.classList.remove('act-retry'),440)
      api.say('再演一次，咱们再猜猜！','again10')
      return
    }
    stage.dataset.phase='correct'
    used.add(answer)
    story.querySelector('h3').textContent='猜对啦，是'+names[answer]+'！'
    tile.classList.add('act-yes')
    tile.insertAdjacentHTML('beforeend',api.icon('star'))
    api.quiet()
    api.pop(true)
    api.progress(++done,total)
    api.say(done===total?'配合得真好！':'交换一下，轮到'+partner()+'演啦！')
    api.later(()=>{
      if(done===total){api.win('一起演出了 '+total+' 只小动物！');return}
      turn()
      answer=null
      cover()
    },1150)
  }
  api.hint(()=>{
    const phase=stage.dataset.phase
    if(phase==='correct')return
    const help={cover:partner()+'闭眼，'+role()+'点「偷偷看题」。',secret:'可以试试图下面的动作哦！',guess:'让'+role()+'再演一遍，仔细看动作。'}
    const voice=phase==='cover'?(actor==='kid'?'intro10':'adult10'):'hint10'
    api.say(help[phase],voice)
  })
  // Keep the same card but conceal it as soon as the screen is turned or put away.
  function shield(){
    if(stage.dataset.phase==='secret'){api.quiet();cover(false)}
  }
  function hideIfAway(){if(document.hidden)shield()}
  const portrait=matchMedia('(orientation: portrait)')
  portrait.addEventListener?.('change',shield)
  window.addEventListener('orientationchange',shield)
  window.addEventListener('pagehide',shield)
  screen.orientation?.addEventListener?.('change',shield)
  document.addEventListener('visibilitychange',hideIfAway)
  api.progress(0,total)
  cover()
  return ()=>{
    portrait.removeEventListener?.('change',shield)
    window.removeEventListener('orientationchange',shield)
    window.removeEventListener('pagehide',shield)
    screen.orientation?.removeEventListener?.('change',shield)
    document.removeEventListener('visibilitychange',hideIfAway)
  }
}
