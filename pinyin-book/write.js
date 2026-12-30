'use strict'
window.mountBookWrite = function mountBookWrite(root,api){
  // Notebook coordinates. The middle band is y=111..196. The same paths
  // drive the small examples, the moving pen and touch recognition.
  const a=x=>[
    ['左半圆',`M${x} 134c-20 -25 -72 -12 -72 20s50 45 72 18`,
      `M${x-43} 98q-55 13 -49 76m-11 -12l11 12 8 -14`,'往左绕'],
    ['竖右弯',`M${x} 121v48q0 17 17 17`,
      `M${x+25} 120v29q0 17 17 17m-9 -11l9 11 -12 7`,'往下写，再往右弯']
  ]
  const down=x=>['竖',`M${x} 49V186`,`M${x-34} 54V175m-10 -13l10 13 10 -13`,'往下描']
  const i=x=>[
    ['竖',`M${x} 121V186`,`M${x+27} 122V183m-9 -12l9 12 9 -12`,'往下描'],
    ['点',`M${x} 79h.1`,`M${x+38} 53l-23 17m2 -12l-2 12 14 1`,'轻轻点一下']
  ]
  const u=[
    ['竖右弯','M222 121V159C222 199 273 189 290 169',
      'M197 121V159Q197 190 218 200M204 201L218 200L215 185','往下写，再往右弯'],
    ['竖','M290 121V186','M317 122V183M308 171L317 183L326 171','往下描']
  ]
  const {id,glyph}=api
  const [message,strokes]={
    a:['先写<b>左半圆</b><br>再写<b>竖右弯</b>',a(284)],
    o:['从<b>左上方</b>起笔<br>一笔<b>绕一圈</b>',[
      ['圆圈','M235 127C212 143 218 186 256 186C302 186 302 121 256 121Q244 121 235 127',
        'M205 117Q178 157 210 190M195 189L210 190L211 175','向左下绕，回到起点']
    ]],
    e:['先<b>向右</b>写横<br>再<b>向左</b>绕',[
      ['横折左半圆','M222 153H290C290 113 238 111 225 140C211 176 251 201 286 176',
        'M230 93H301M290 83L301 93L290 103M198 137Q187 173 215 196M200 196L215 196L214 181','向右写横，接着往左绕']
    ]],
    i:['先写<b>竖</b><br>再写<b>点</b>',i(256)],
    u:['先写<b>竖右弯</b><br>再写<b>竖</b>',u],
    v:['先写<b>u</b><br>再点<b>两点</b>',[
      ...u,
      ['左点','M233 79h.1','M195 53L218 70M216 58L218 70L204 71','点左边'],
      ['右点','M279 79h.1','M317 53L294 70M296 58L294 70L308 71','点右边']
    ]],
    b:['先写<b>竖</b><br>再写<b>右半圆</b>',[
      down(213),
      ['右半圆','M213 135C244 104 293 118 293 154C293 191 245 198 213 175',
        'M276 99C310 108 331 148 310 180M306 165L309 181L325 176','往右绕']
    ]],
    sh:['先写<b>s</b><br>再写<b>h</b>',[
      ['写 s','M216 129C199 115 157 121 160 139C163 158 219 149 218 170C217 189 175 192 155 178',
        'M211 100Q153 80 134 135M128 121L134 135L149 128','往左弯，再往右弯'],
      down(267),
      ['弯竖','M267 143C283 113 337 110 337 148V186','M298 99Q363 91 362 176M352 163L362 176L372 163','向右弯，再往下描']
    ]],
    ai:['先写<b>ɑ</b><br>再写<b>i</b>',[...a(253),...i(323)]]
  }[id]
  const step=(stroke,i)=>`
    <button type="button" class="step" data-example="${i}" aria-label="看第${i+1}笔，${stroke[0]}">
      <span class="stepNum">${i+1}</span>
      <svg viewBox="${strokes.length>2?'118 0 276 307':'0 0 513 307'}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M-22 26H535M-22 281H535" stroke="#a1cdeb" stroke-width="6"/>
        <path d="M-22 111H535M-22 196H535" stroke="#88bfdf" stroke-width="5" stroke-dasharray="16 12"/>
        ${strokes.map((s,k)=>`<path d="${s[1]}" stroke="${k===i?'#f95129':k<i?'#233f66':'#c9d9df'}" stroke-width="19"/>`).join('')}
        <path d="${stroke[2]}" stroke="#fd8020" stroke-width="9"/>
      </svg>
      <span class="stepName">${stroke[0]}</span>
    </button>`
  const playIcon='<svg width="36" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 7Q7 0 14 4L34 16Q40 20 34 24L14 36Q7 40 7 33Z" fill="#fff"/></svg>'
  root.innerHTML=`
    <section class="sheet mentor">
      ${api.header('看笔顺')}
      <div class="shade" style="width:203px;top:267px;left:60px"></div>
      <div class="spr free rabbit"></div>
      ${api.spark(60,131,25)}${api.spark(240,100,19)}
      <div class="speech">${message}</div>
      <div class="steps" data-count="${strokes.length}">${strokes.map(step).join('')}</div>
      <button type="button" class="cta place" id="writeDemo">${playIcon}看示范</button>
    </section>
    <section class="sheet right practice">
      ${api.header('描一描')}
      <div class="pad place">
        <svg viewBox="0 0 513 307" role="img" aria-label="${glyph} 四线三格">
          <path d="M20 26H493M20 281H493" stroke="#74b7e7" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M20 111H493M20 196H493" stroke="#72b7e7" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M256 27V281" stroke="#c5dae8" stroke-width="2" stroke-dasharray="5 7"/>
          <g class="copyLines" fill="none" stroke-linejoin="round" stroke-linecap="round">
            ${strokes.map(s=>`<path d="${s[1]}" stroke="#ffdeb0" stroke-width="21"/>`).join('')}
            ${strokes.map((s,i)=>`<path data-stroke="${i}" d="${s[1]}" stroke="#fa8e19" stroke-width="5" stroke-dasharray="7 10"/>
              <path class="direction" d="${s[2]}" stroke-width="5"/>`).join('')}
            ${strokes.map(s=>`<path class="traced" d="${s[1]}" stroke="#ee4c29" stroke-width="19"/>`).join('')}
            <circle class="writePoint" r="15" fill="#16c27c" stroke="white" stroke-width="4"/>
          </g>
          <g class="freeLines" fill="none" stroke="#1466b3" stroke-linecap="round" stroke-linejoin="round" stroke-width="10"></g>
        </svg>
        <div class="spr free pencil"></div>
      </div>
      <div class="traceNote place" role="status"></div>
      <div class="padActions place">
        <button type="button" class="cta plain" id="writeUndo">撤销</button>
        <button type="button" class="cta plain" id="writeReset">
          <svg width="32" viewBox="0 0 36 36" aria-hidden="true"><path d="M6 13A14 14 0 1 1 6 26M6 4V14H16" stroke="currentColor" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>重描</span>
        </button>
        <button type="button" class="cta" id="writeMode"><span class="spr pencil"></span><span>自己写</span></button>
        <button type="button" class="cta" id="writeFinish">完成</button>
      </div>
    </section>`
  const find=s=>root.querySelector(s)
  const pad=find('.pad'),svg=find('.pad svg'),point=find('.writePoint'),pen=find('.pad .pencil')
  const note=find('.traceNote'),demo=find('#writeDemo'),reset=find('#writeReset'),mode=find('#writeMode')
  const freeLines=find('.freeLines'),undo=find('#writeUndo'),finish=find('#writeFinish')
  const examples=[...root.querySelectorAll('[data-example]')]
  const lines=[...svg.querySelectorAll('[data-stroke]')].map((guide,i)=>{
    const length=guide.getTotalLength(),last=Math.ceil(length/2.5)
    const samples=Array.from({length:last+1},(_,j)=>guide.getPointAtLength(j*length/last))
    return {guide,length,last,samples,dot:length<1,ink:svg.querySelectorAll('.traced')[i],arrow:svg.querySelectorAll('.direction')[i]}
  })
  const notes=[],distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  let stroke=0,progress=0,free=false,signed=false,frame=0,pointer=null,previous=null
  function paint(line,amount){
    line.ink.style.display=amount>0?'':'none'
    line.ink.setAttribute('stroke-dasharray',line.length*amount+' '+(line.length+1))
  }
  function mark(p){
    point.setAttribute('cx',p.x)
    point.setAttribute('cy',p.y)
    pen.style.left=(p.x-9)+'px'
    pen.style.top=(p.y-83)+'px'
  }
  function showTrace(){
    const current=lines[stroke]
    lines.forEach((line,i)=>{
      paint(line,i<stroke?1:i>stroke?0:progress/line.last)
      line.arrow.style.display=i<stroke||((id.length>1||id==='v')&&i>stroke)?'none':''
      line.arrow.setAttribute('stroke',i===stroke?'#11b971':'#f9a338')
    })
    point.style.display=current?'':'none'
    pen.hidden=!current||!!progress
    if(current){
      mark(current.samples[progress])
      const start='<span class="green">绿点</span>'
      const dotHint=id==='v'?strokes[stroke][3]+'的'+start:'轻轻点一下'+start
      note.innerHTML=progress?'从'+start+'接着描':current.dot?dotHint:'从'+start+'开始，'+strokes[stroke][3]
    }else note.textContent='写好啦！'
  }
  function showFree(){
    pen.hidden=true
    // The stem of i spans only 65 units. Its dot, like both dots in ü,
    // contributes a separate pen tap with no travel.
    const minStrokes=['i','u','v'].includes(id)?lines.length:id.length
    const enough=notes.reduce((sum,n)=>sum+n.length,0)>(id==='i'?40:80) && notes.length>=minStrokes
    undo.disabled=!notes.length
    finish.disabled=!enough||signed
    note.textContent=signed?'写好啦！':!notes.length?'试着写一写 '+glyph:enough?'写好后，点一下完成':'再写一写 '+glyph
  }
  function refresh(){
    Object.assign(pad.dataset,{mode:free?'free':'trace',demo:'false',stroke,progress,done:free?signed:stroke===lines.length})
    find('.practice .head').textContent=free?'自己写':'描一描'
    find('.copyLines').style.display=free?'none':''
    freeLines.style.display=free?'':'none'
    undo.hidden=finish.hidden=!free
    reset.lastElementChild.textContent=free?'清空':'重描'
    mode.lastElementChild.textContent=free?'去描红':'自己写'
    if(free)showFree()
    else showTrace()
  }

  function stopDemo(finished=false){
    if(frame&&!finished)api.stop()
    cancelAnimationFrame(frame)
    frame=0
    pad.dataset.demo='false'
    examples.forEach(btn=>btn.classList.remove('showing'))
    demo.innerHTML=playIcon+'看示范'
  }
  function demonstrate(only){
    if(pointer!==null)return
    const wasRunning=!!frame
    stopDemo()
    if(wasRunning&&only===undefined){refresh();return}
    pad.dataset.demo='true'
    find('.copyLines').style.display=''
    freeLines.style.display='none'
    point.style.display='none'
    demo.textContent='停止示范'
    api.speak('traceArrow')
    let index=only??0,started=performance.now()
    // The demonstration uses its own cursor so a replay never earns a star
    // or changes how much the child has already written.
    function tick(now){
      const line=lines[index],time=now-started
      const duration=line.dot?300:Math.max(720,line.length*6)
      const amount=api.motion()?Math.min(1,time/duration):1
      for(let i=0;i<lines.length;i++){
        const entry=lines[i]
        paint(entry,i<index?1:i>index?0:amount)
        entry.arrow.style.display=i===index?'':'none'
        entry.arrow.setAttribute('stroke','#11b971')
        examples[i].classList.toggle('showing',i===index)
      }
      pen.hidden=!api.motion()
      if(!pen.hidden)mark(line.guide.getPointAtLength(line.length*amount))
      const words='第 '+(index+1)+' 笔，'+strokes[index][0]
      if(note.textContent!==words)note.textContent=words
      if(time>duration+500){
        if(only!==undefined||++index===lines.length){
          stopDemo(true)
          refresh()
          return
        }
        started=now
      }
      frame=requestAnimationFrame(tick)
    }
    tick(started)
  }
  demo.onclick=()=>demonstrate()
  examples.forEach((btn,i)=>btn.onclick=()=>demonstrate(i))

  function release(){
    const active=pointer
    pointer=null
    if(active!==null&&svg.hasPointerCapture(active))svg.releasePointerCapture(active)
  }
  function celebrate(){
    api.pop()
    api.speak('win17')
    api.award()
  }
  function next(){
    release()
    stroke++
    progress=0
    refresh()
    if(stroke===lines.length)celebrate()
    else api.pop()
  }
  function local(e){
    const p=svg.createSVGPoint()
    p.x=e.clientX
    p.y=e.clientY
    return p.matrixTransform(svg.getScreenCTM().inverse())
  }
  // Search locally, in order, to prevent skipping the middle of a loop.
  function trace(p){
    const line=lines[stroke]
    let best=progress,dist=distance(line.samples[best],p)
    for(let i=progress+1;i<=Math.min(line.last,progress+17);i++){
      const d=distance(line.samples[i],p)
      if(d<dist){best=i;dist=d}
    }
    if(dist>24||best===progress)return
    progress=best
    if(progress>=line.last*.82&&line.length*(1-progress/line.last)<15){next();return}
    mark(line.samples[progress])
    paint(line,progress/line.last)
    pad.dataset.progress=String(progress)
  }
  function startFree(p){
    const path=document.createElementNS(svg.namespaceURI,'path')
    const d='M'+p.x+' '+p.y+'l.1 0'
    path.setAttribute('d',d)
    freeLines.appendChild(path)
    notes.push({path,d,length:0})
    signed=false
    pad.dataset.done='false'
    showFree()
  }
  function drawFree(p){
    const mark=notes.at(-1),jump=distance(previous,p)
    if(jump<1.5)return
    mark.length+=jump
    mark.d+='L'+p.x.toFixed(1)+' '+p.y.toFixed(1)
    mark.path.setAttribute('d',mark.d)
  }
  // Keep a fast pen stroke from becoming a browser fling that swallows
  // the next tap on a control or on the dot of i.
  svg.addEventListener('touchstart',e=>{
    if(e.cancelable)e.preventDefault()
  },{passive:false})
  svg.onpointerdown=e=>{
    if(pointer!==null||e.button!==0||!e.isPrimary)return
    e.preventDefault()
    if(frame){stopDemo();refresh()}
    const p=local(e)
    if(free)startFree(p)
    else{
      const line=lines[stroke]
      if(!line)return
      // Keep the vertical tolerance for little fingers, but don't accept the
      // same tap between the two dots of ü twice.
      const center=256
      const wrongSide=id==='v'&&line.dot&&(stroke===2?p.x>=center-3:p.x<=center+3)
      if(wrongSide||distance(line.samples[progress],p)>32){
        if(progress&&distance(line.samples[0],p)<29){progress=0;showTrace()}
        else{
          note.innerHTML='先找<span class="green">绿点</span>哦！'
          api.speak('traceDot')
          return
        }
      }
      if(line.dot){next();return}
      pen.hidden=true
      note.textContent='跟着箭头慢慢描'
    }
    pointer=e.pointerId
    previous=p
    svg.setPointerCapture(pointer)
  }
  svg.onpointermove=e=>{
    if(e.pointerId!==pointer)return
    const coalesced=e.getCoalescedEvents?.()
    for(const event of coalesced?.length?coalesced:[e]){
      if(pointer!==e.pointerId)break
      const p=local(event)
      if(free)drawFree(p)
      else trace(p)
      previous=p
    }
  }
  svg.onpointerup=e=>{
    if(e.pointerId!==pointer)return
    const p=local(e)
    if(free)drawFree(p)
    else trace(p)
    if(pointer!==null){release();refresh()}
  }
  svg.onpointercancel=svg.onlostpointercapture=e=>{
    if(e.pointerId===pointer){release();refresh()}
  }
  mode.onclick=()=>{
    release();stopDemo()
    free=!free
    refresh()
    api.pop()
  }
  reset.onclick=()=>{
    release();stopDemo()
    if(free){notes.length=0;freeLines.replaceChildren();signed=false}
    else{stroke=0;progress=0}
    refresh()
    api.pop()
  }
  undo.onclick=()=>{
    release();stopDemo()
    notes.pop()?.path.remove()
    signed=false
    refresh()
    api.pop()
  }
  finish.onclick=()=>{
    if(pointer!==null||finish.disabled)return
    stopDemo()
    signed=true
    refresh()
    celebrate()
  }
  refresh()
  function pause(){
    release();stopDemo();refresh()
  }
  root.addEventListener('pausebook',pause)
  return ()=>{root.removeEventListener('pausebook',pause);release();stopDemo()}
}
