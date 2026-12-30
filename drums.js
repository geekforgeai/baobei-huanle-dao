'use strict'
;(()=>{
  const drums=[
    {name:'红色爱心鼓',sound:'low',light:'#ff9596',color:'#fa4660',edge:'#b62349',deep:'#9f2145',
      mark:'<path d="M32 56C19 46 4 36 4 21C4 6 22 0 32 14C42 0 60 6 60 21C60 36 45 46 32 56Z"/>'},
    {name:'蓝色星星鼓',sound:'mid',light:'#76edff',color:'#15b4f2',edge:'#1471d6',deep:'#2154aa',
      mark:'<path stroke="currentColor" stroke-width="6" stroke-linejoin="round" d="m32 6 8 16 18 3-13 13 3 18-16-9-16 9 3-18L6 25l18-3Z"/>'},
    {name:'黄色小花鼓',sound:'high',light:'#ffe47a',color:'#ffb01f',edge:'#e77910',deep:'#c0551b',
      mark:'<path d="M19 17a13 13 0 0 1 26 0 13 13 0 0 1 8 24 13 13 0 0 1-21 15 13 13 0 0 1-21-15 13 13 0 0 1 8-24Z"/><circle cx="32" cy="33" r="10" fill="#fff4c1"/>'}
  ]
  const symbol=i=>'<g fill="currentColor" color="'+drums[i].color+'">'+drums[i].mark+'</g>'
  const grad=(id,stops,vertical=false)=>'<linearGradient id="drum-'+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+
    stops.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'

  // Each pad has its own shell and felt tip. The head, hardware and beater move independently.
  function toy(d,i){
    const ref=name=>'url(#drum-'+i+name+')'
    const defs=grad(i+'shell',[[0,d.deep],[.09,d.edge],[.25,d.color],[.44,d.light],[.69,d.color],[.95,d.edge],[1,d.deep]])+
      grad(i+'rim',[[0,'#da721c'],[.1,'#ffbd3c'],[.25,'#fff79a'],[.53,'#ffd04f'],[.82,'#ff9d27'],[.95,'#ffe177'],[1,'#da721c']])+
      grad(i+'skin',[[0,'#f4c68b'],[.2,'#ffedbe'],[.75,'#fffbec'],[1,'#fff3ce']],true)+
      grad(i+'shaft',[[0,'#faac58'],[.24,'#fff4c5'],[.55,'#ffcf75'],[1,'#cd6d1e']],true)+
      '<radialGradient id="drum-'+i+'tip" cx=".33" cy=".23" r=".79"><stop stop-color="#fff"/><stop offset=".21" stop-color="'+d.light+'"/><stop offset=".67" stop-color="'+d.color+'"/><stop offset="1" stop-color="'+d.edge+'"/></radialGradient>'
    const laces=[1,-1].map(side=>`
      <g transform="translate(140 0) scale(${side} 1)" stroke-linecap="round">
        <path d="M118 156 95 246 76 182" stroke="${d.deep}" opacity=".46" stroke-width="12" fill="none"/>
        <path d="M118 153 95 243 76 179" stroke="#eca039" stroke-width="10" fill="none"/>
        <path d="M118 151 95 241 76 177" stroke="#fff3b5" stroke-width="6" fill="none"/>
        <g fill="${ref('rim')}" stroke="#b9691e" stroke-width="1.6">
          <ellipse cx="95" cy="245" rx="7" ry="9"/><ellipse cx="76" cy="175" rx="8" ry="10"/><ellipse cx="118" cy="151" rx="6" ry="9"/>
        </g>
        <ellipse cx="44" cy="224" rx="13" ry="7" fill="#ff8b8d" opacity=".85"/>
        <g class="drum-eye">
          <ellipse cx="31" cy="211" rx="8.5" ry="11" fill="#462740"/>
          <circle cx="28" cy="207" r="3" fill="#fff"/>
        </g>
        <path class="drum-smile" d="M22 214q9-14 18 0" stroke="#462740" stroke-width="5" fill="none"/>
        <path d="m39 223 2-3m4 3 2-3" stroke="#fff0cf" stroke-width="2.4"/>
      </g>`).join('')
    const mouths=[
      '<path d="M127 220q13 5 26 0c-2 21-24 21-26 0" fill="#54243f"/><path d="M132 231q8-8 16 0-8 8-16 0" fill="#ff7d87"/>',
      '<path d="M128 221q12 18 24 0" fill="none" stroke="#422841" stroke-width="5" stroke-linecap="round"/>',
      '<path d="M125 221q5 11 15 1 10 10 15-1" fill="none" stroke="#633120" stroke-width="4.5" stroke-linecap="round"/>'
    ]
    return `<svg viewBox="0 0 280 300" aria-hidden="true" stroke-linejoin="round">
      <defs>${defs}</defs>
      <ellipse cx="140" cy="256" rx="135" ry="39" fill="#6d391c" opacity=".23"/>
      <ellipse cx="140" cy="255" rx="116" ry="31" fill="#703418" opacity=".28"/>
      <g class="drum-shell">
        <path d="M16 116h248l-7 113c-5 70-229 70-234 0Z" fill="${ref('shell')}" stroke="${d.deep}" stroke-width="3"/>
        <path d="M20 146c22 70 219 70 240 0l4-27H16Z" fill="${d.deep}" opacity=".43"/>
        <path d="M22 215c8 58 230 58 236 0v17c-5 66-229 66-236 0Z" fill="${ref('rim')}" stroke="#c46d23" stroke-width="2.5"/>
        <path d="M24 218c14 54 218 54 232 0" fill="none" stroke="#ffffba" stroke-width="3"/>
        <path d="M11 117h258v18c0 73-258 73-258 0Z" fill="${ref('rim')}" stroke="#c46d23" stroke-width="3"/>
        ${laces}${mouths[i]}
        <ellipse cx="140" cy="117" rx="129" ry="57" fill="${ref('rim')}" stroke="#c46d23" stroke-width="3"/>
        <ellipse cx="140" cy="117" rx="127" ry="54" fill="none" stroke="#fff6b0" stroke-width="4"/>
        <ellipse class="drum-skin" cx="140" cy="117" rx="115" ry="46" fill="${ref('skin')}" stroke="#db8624" stroke-width="3"/>
        <ellipse cx="140" cy="117" rx="104" ry="39" fill="none" stroke="#db934d" stroke-dasharray="3 6" stroke-linecap="round" stroke-width="2" opacity=".56"/>
        <g transform="translate(96 87) scale(1.375 .93)">${symbol(i)}</g>
        <ellipse class="drum-glow" cx="140" cy="117" rx="118" ry="48" fill="none" stroke="#fff" stroke-width="6"/>
      </g>
      <g class="drum-stock">
        <g transform="translate(139 52) rotate(-18)">
          <rect x="0" y="-7" width="131" height="14" rx="7" fill="${ref('shaft')}" stroke="#b66828" stroke-width="2"/>
          <rect x="76" y="-10" width="57" height="20" rx="10" fill="${d.color}" stroke="${d.deep}" stroke-width="2"/>
          <path d="M85-4h38" stroke="${d.light}" stroke-linecap="round" stroke-width="5"/>
          <path d="M86-9V9m8-18V9" stroke="#fff6cc" stroke-width="3"/>
          <circle r="22" fill="${ref('tip')}" stroke="${d.deep}" stroke-width="2"/>
        </g>
      </g>
      <g class="drum-burst" stroke="#fffef1" stroke-linejoin="round" stroke-width="3" fill="#ffbd18">
        <path d="m62 23 7 19 19 7-19 7-7 19-7-19-19-7 19-7Z"/>
        <path d="m24 47 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>
        <path d="m238 40 6 13 13 6-13 6-6 13-6-13-13-6 13-6Z"/>
      </g>
    </svg>`
  }

  window.islandGames[9]=function imitation(api){
    const count=api.level+2, total=3
    const stage=document.createElement('section')
    stage.className='drums-stage'
    stage.dataset.count=count
    stage.setAttribute('aria-label','敲小鼓')
    const child='<circle cx="12" cy="8" r="5"/><path d="M3 22q0-8 9-8t9 8Z"/>'
    stage.innerHTML=`
      <div class="drums-mode" role="group" aria-label="谁出题">
        <button class="drums-solo"><svg viewBox="0 0 24 24" aria-hidden="true">${child}</svg>自己玩</button>
        <button class="drums-family"><svg viewBox="0 0 36 24" aria-hidden="true">${child}<g transform="translate(17 5) scale(.78)">${child}</g></svg>亲子玩</button>
      </div>
      <div class="drums-beats" role="group" aria-label="鼓点顺序">${'<span class="drums-beat"></span>'.repeat(count)}</div>
      <button class="drums-listen"></button>
      <div class="drums-deck" aria-hidden="true"></div>
      ${drums.map((d,i)=>`<button class="drum-pad" data-drum="${i}" aria-label="${d.name}" aria-keyshortcuts="${i+1}">${toy(d,i)}</button>`).join('')}`
    api.root.append(stage)
    const [solo,family,listen,...pads]=stage.querySelectorAll('button')
    const beats=[...stage.querySelectorAll('.drums-beat')]
    let mode='solo',state,step=0,wins=0,pattern=[],guided=false,disposed=false
    let timer,light,resume=0,lastTap=0
    const delays=[]
    const active=()=>!disposed&&!document.hidden&&state!=='done'
    function dark(){
      clearTimeout(light)
      for(const pad of pads)pad.classList.remove('is-lit','is-tapped')
    }
    function strike(i,duration=360){
      dark()
      // Consecutive taps on the same pad must each restart the swing.
      void pads[i].offsetWidth
      pads[i].classList.add(state==='play'&&i!==pattern[step]?'is-tapped':'is-lit')
      api.sfx(drums[i].sound)
      light=api.later(dark,duration)
    }
    function display(next){
      state=next
      Object.assign(stage.dataset,{mode,state,step})
      solo.setAttribute('aria-pressed',mode==='solo')
      family.setAttribute('aria-pressed',mode==='family')
      const recording=state==='record'
      const locked=!['ready','record','play'].includes(state)
      const caption={ready:'听一听',record:'重新录',listen:'仔细听',pass:'轮到你',play:'再听听',success:'敲对啦',done:'真棒！'}
      listen.innerHTML=api.icon(recording||state==='play'?'again':'play')+caption[state]
      listen.setAttribute('aria-disabled',locked)
      for(const [i,pad] of pads.entries()){
        pad.setAttribute('aria-disabled',locked)
        pad.classList.toggle('is-hint',state==='play'&&guided&&pattern[step]===i)
      }
      beats.forEach((slot,j)=>{
        const show=state!=='ready'&&(j<step||state==='play'&&(api.level===0||guided&&j===step))
        slot.classList.toggle('is-next',(recording||state==='play')&&j===step)
        slot.classList.toggle('is-right',state==='play'&&j<step)
        if(show){
          slot.dataset.drum=pattern[j]
          slot.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+symbol(pattern[j])+'</svg>'
        }else{
          delete slot.dataset.drum
          slot.textContent=j+1
        }
        slot.setAttribute('aria-label','第'+(j+1)+'拍'+(show?'，'+drums[pattern[j]].name:''))
      })
    }
    function record(voice){
      pattern=[]
      delays.length=0
      step=0
      display('record')
      api.say('请大人先敲 '+count+' 下，宝贝来学。',voice)
    }
    function start(selected){
      clearTimeout(timer)
      dark()
      api.quiet()
      mode=selected
      guided=false
      step=0
      if(mode==='family'){record('family9');return}
      const previous=pattern
      // Draw a fresh sequence. Repeated beats first appear on the harder levels.
      pattern=Array.from({length:count},()=>Math.floor(Math.random()*3))
      if(pattern.every(i=>i===pattern[0]))pattern[1]=(pattern[1]+1)%3
      if(pattern.join()===previous.join())pattern=pattern.map(i=>(i+1)%3)
      if(!wins){
        display('ready')
        api.say('点一下小三角，听听小鼓怎么敲。','intro9')
      }else demonstrate()
    }
    function yourTurn(){
      if(!active())return
      display('play')
      api.say(step?'接着敲第 '+(step+1)+' 下吧！':'轮到你啦，照着顺序敲一敲！')
    }
    function demonstrate(){
      api.quiet()
      dark()
      resume=step
      step=0
      guided=false
      display('listen')
      api.say('看一看，哪只小鼓亮了？')
      function beat(){
        if(!active())return
        if(step===count){step=resume;yourTurn();return}
        const delay=mode==='family'?(delays[step]??700):700
        strike(pattern[step++],Math.min(460,delay*.72))
        display('listen')
        timer=api.later(beat,delay)
      }
      timer=api.later(beat,180)
    }
    function tap(i){
      if(!active()||!['play','record','ready'].includes(state))return
      api.quiet()
      strike(i)
      if(state==='ready'){api.say('点一下「听一听」，就能开始啦！');return}
      if(state==='record'){
        // Retain the parent's pauses, bounded so each light is easy to follow.
        // Only the order matters when the child takes a turn.
        const now=performance.now()
        if(step)delays.push(Math.max(360,Math.min(1600,now-lastTap)))
        lastTap=now
        pattern.push(i)
        step++
        if(step<count){
          display('record')
          api.say('再敲 '+(count-step)+' 下，就轮到宝贝啦！')
        }else{
          display('pass')
          api.say('记住啦，换宝贝来敲！')
          timer=api.later(()=>{step=0;yourTurn()},650)
        }
        return
      }
      if(i!==pattern[step]){
        guided=true
        display('play')
        api.say('试试会发光的'+drums[pattern[step]].name+'！')
        return
      }
      guided=false
      if(++step<count){yourTurn();return}
      api.progress(++wins,total)
      display('success')
      api.say(wins===total?'三组鼓点都敲对啦！':'敲对啦！下一组来啦。')
      timer=api.later(advance,1000)
    }
    function advance(){
      if(!active())return
      if(wins===total){
        display('done')
        api.win('敲对了三组鼓点，真是小鼓手！')
      }else start(mode)
    }
    for(const [i,pad] of pads.entries())pad.onclick=()=>tap(i)
    solo.onclick=()=>{if(active()&&mode!=='solo'&&state!=='success')start('solo')}
    family.onclick=()=>{if(active()&&mode!=='family'&&state!=='success')start('family')}
    listen.onclick=()=>{
      if(!active())return
      if(state==='ready'||state==='play')demonstrate()
      else if(state==='record'){api.quiet();dark();record('family9')}
    }
    api.hint(()=>{
      if(!active())return
      if(state==='record'){api.say('请大人再敲 '+(count-step)+' 下。','family9');return}
      if(state!=='ready'&&state!=='play')return
      guided=true
      display('play')
      api.say('跟着亮起来的小鼓敲吧！','hint9')
    })
    function key(e){
      if(!active()||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!['1','2','3'].includes(e.key))return
      e.preventDefault()
      tap(Number(e.key)-1)
    }
    function visibility(){
      if(document.hidden){
        clearTimeout(timer)
        dark()
        api.quiet()
      }else if(state==='success')advance()
      else if(state==='pass'){step=0;yourTurn()}
      else if(state==='listen'){
        step=resume
        display('ready')
        api.say('点一下「听一听」，再听一遍吧！')
      }
    }
    document.addEventListener('visibilitychange',visibility)
    document.addEventListener('keydown',key)
    api.onSound(enabled=>{if(enabled&&state==='listen')api.quiet()})
    api.progress(0,total)
    start('solo')
    return ()=>{
      disposed=true
      clearTimeout(timer)
      dark()
      document.removeEventListener('visibilitychange',visibility)
      document.removeEventListener('keydown',key)
    }
  }
})()
