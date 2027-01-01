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
  const o=x=>[
    ['圆圈',`M${x-21} 127c-23 16 -17 59 21 59c46 0 46 -65 0 -65q-12 0 -21 6`,
      `M${x-51} 117q-27 40 5 73m-15 -1l15 1 1 -15`,'向左下绕，回到起点']
  ]
  const e=x=>[
    ['横折左半圆',`M${x-34} 153h68c0 -40 -52 -42 -65 -13c-14 36 26 61 61 36`,
      `M${x-26} 93h71m-11 -10l11 10 -11 10M${x-58} 137q-11 36 17 59m-15 0h15l-1 -15`,'向右写横，接着往左绕']
  ]
  const u=x=>[
    ['竖右弯',`M${x-34} 121v38c0 40 51 30 68 10`,
      `M${x-59} 121v38q0 31 21 41m-14 1l14 -1 -3 -15`,'往下写，再往右弯'],
    ['竖',`M${x+34} 121V186`,`M${x+61} 122V183m-9 -12l9 12 9 -12`,'往下描']
  ]
  const v=x=>[
    ...u(x),
    ['左点',`M${x-23} 79h.1`,`M${x-61} 53l23 17m-2 -12l2 12 -14 1`,'点左边'],
    ['右点',`M${x+23} 79h.1`,`M${x+61} 53l-23 17m2 -12l-2 12 14 1`,'点右边']
  ]
  // Letters that differ only in stem height or placement share the same arc.
  // Start and finish 10 units inside the middle band to allow for pen width.
  const stem=(x,top=121,bottom=186,dx=-28)=>[
    '竖',`M${x} ${top}V${bottom}`,`M${x+dx} ${top}V${bottom-4}m-9 -12l9 12 9 -12`,'从上往下写'
  ]
  const leftHalf=x=>[
    '左半圆',`M${x} 134c-24 -24 -73 -13 -73 20s50 44 73 19`,
    `M${x-43} 98q-55 13 -49 76m-11 -12l11 12 8 -14`,'往左绕'
  ]
  const hook=x=>[
    '竖左弯',`M${x} 121V220c0 33 -34 39 -58 23`,
    `M${x+28} 135v75q0 47 -44 55m10 -11l-10 11 15 7`,'往下写，再往左弯'
  ]
  const arch=x=>[
    '右弯竖',`M${x} 143c15 -30 67 -33 67 5v38`,
    `M${x+6} 102q34 -30 60 0m-14 -2l14 2 -1 -14`,'向右弯，再往下描'
  ]
  const bar=['短横','M213 122H283','M255 95H292M280 86L292 95L280 104','从左往右写']
  const rightHalf=['右半圆','M213 135C244 104 293 118 293 154C293 191 245 198 213 175',
    'M276 99C310 108 331 148 310 180M306 165L309 181L325 176','往右绕']
  const rightSlant=['右斜','M223 121L289 186','M193 128L253 188M238 186L253 188L251 173','斜着往右下写']
  const vee=x=>[
    '斜下斜上',`M${x} 121l33 65 33 -65`,
    `M${x+17} 98l16 32 16 -32m-14 5l14 -5 4 14`,'向右下，再折向右上'
  ]
  const zig=x=>[
    '横左斜横',`M${x} 121h66l-66 65h66`,
    `M${x} 96h60m-12 -9l12 9 -12 9M${x+20} 133l-38 38m1 -14l-1 14 14 -1M${x+6} 214h60m-12 -9l12 9 -12 9`,
    '向右，折向左下，再向右'
  ]
  const snake=x=>[
    '左弯右弯',`M${x} 129c-17 -14 -59 -8 -56 10s59 10 58 31c-1 19 -43 22 -63 8`,
    `M${x-5} 100q-58 -20 -77 35m-6 -14l6 14 15 -7`,'往左弯，再往右弯'
  ]
  const pair=(letter,first)=>['先写<b>'+letter+'</b><br>再写<b>h</b>',[first,down(267),arch(267)]]
  const {id,glyph}=api
  const r=x=>[
    stem(x),
    ['右上弯',`M${x} 154q12 -38 54 -32`,`M${x-13} 102q35 -26 72 -7m-14 4l14 -4 -5 -14`,'从竖上向右上弯']
  ]
  const blend=(left,right)=>['先写<b>'+glyph[0]+'</b><br>再写<b>'+glyph[1]+'</b>',[...left,...right]]

  const [message,strokes]={
    a:['先写<b>左半圆</b><br>再写<b>竖右弯</b>',a(284)],
    o:['从<b>左上方</b>起笔<br>一笔<b>绕一圈</b>',o(256)],
    e:['先<b>向右</b>写横<br>再<b>向左</b>绕',e(256)],
    i:['先写<b>竖</b><br>再写<b>点</b>',i(256)],
    u:['先写<b>竖右弯</b><br>再写<b>竖</b>',u(256)],
    v:['先写<b>u</b><br>再点<b>两点</b>',v(256)],
    b:['先写<b>竖</b><br>再写<b>右半圆</b>',[down(213),rightHalf]],
    p:['竖伸进<b>下格</b><br>再写<b>右半圆</b>',[stem(213,121,250),rightHalf]],
    m:['先写<b>竖</b><br>再写<b>两个门洞</b>',[stem(189),arch(189),arch(256)]],
    f:['先写<b>左弯竖</b><br>再写<b>短横</b>',[
      ['左弯竖','M293 56C275 39 244 50 244 81V186','M249 34Q213 43 213 82V97M204 85L213 97L222 85','先向左弯，再往下写'],
      bar
    ]],
    d:['先写<b>左半圆</b><br>竖从<b>上格</b>起',[leftHalf(293),stem(293,49,186,28)]],
    t:['先写<b>竖右弯</b><br>再写<b>短横</b>',[
      ['竖右弯','M244 49V155Q244 197 292 181','M214 53V155Q214 193 238 205M223 208L238 205L233 191','往下写，再向右弯'],
      bar
    ]],
    n:['竖写在<b>中格</b><br>再写<b>一个门洞</b>',[stem(222),arch(222)]],
    l:['从<b>上格</b>起笔<br>一竖写到<b>中格</b>',[down(256)]],
    g:['先写<b>左半圆</b><br>再写<b>竖左弯</b>',[leftHalf(293),hook(293)]],
    k:['先写<b>竖</b><br>两斜<b>连着写</b>',[
      down(222),
      ['左斜右斜','M290 121L222 154L290 186','M320 128L267 154L320 180M305 183L320 180L314 166','向左下，再折向右下']
    ]],
    h:['竖从<b>上格</b>起<br>再写<b>右弯竖</b>',[down(222),arch(222)]],
    j:['先写<b>竖左弯</b><br>再点在<b>上格</b>',[hook(277),i(277)[1]]],
    q:['先写<b>左半圆</b><br>竖伸进<b>下格</b>',[leftHalf(293),stem(293,121,250,28)]],
    x:['先往<b>右下</b>写<br>再往<b>左下</b>写',[
      rightSlant,
      ['左斜','M289 121L223 186','M319 128L259 188M261 173L259 188L274 186','斜着往左下写']
    ]],
    zh:pair('z',zig(152)),
    ch:pair('c',leftHalf(222)),
    sh:pair('s',snake(216)),
    r:['先写<b>竖</b><br>再向<b>右上</b>弯',r(231)],
    z:['<b>横、斜、横</b><br>一笔<b>写完</b>',[zig(223)]],
    c:['从<b>右上</b>起笔<br>写个<b>左半圆</b>',[leftHalf(293)]],
    s:['先向<b>左</b>弯<br>再向<b>右</b>弯',[snake(285)]],
    y:['先写<b>右斜</b><br>左斜进<b>下格</b>',[
      ['右斜','M223 121L256 186','M196 127L226 186M213 180L226 186L230 172','斜着往右下写'],
      ['左斜','M289 121L223 251','M317 130L256 250M253 235L256 250L270 243','斜着往左下写']
    ]],
    w:['两个<b>小尖角</b><br>都是<b>先下再上</b>',[vee(190),vee(256)]],
    ai:blend(a(253),i(323)),
    ei:blend(e(228),i(318)),
    ui:blend(u(228),i(318)),
    ao:blend(a(228),o(331)),
    ou:blend(o(196),u(316)),
    iu:blend(i(194),u(284)),
    ie:blend(i(194),e(284)),
    ve:blend(v(196),e(320)),
    er:blend(e(202),r(292))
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
      <span class="stepName">${id==='ve'&&i===4?'横左弯':stroke[0]}</span>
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
        <svg viewBox="0 0 513 307" preserveAspectRatio="none" role="img" aria-label="${glyph} 四线三格">
          <path d="M20 26H493M20 281H493" stroke="#74b7e7" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M20 111H493M20 196H493" stroke="#72b7e7" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M256 27V281" stroke="#c5dae8" stroke-width="2" stroke-dasharray="5 7"/>
          <g class="copyLines" fill="none" stroke-linejoin="round" stroke-linecap="round">
            ${strokes.map(s=>`<path d="${s[1]}" stroke="#ffdeb0" stroke-width="21"/>`).join('')}
            ${strokes.map((s,i)=>`<path data-stroke="${i}" d="${s[1]}" stroke="#fa8e19" stroke-width="5" stroke-dasharray="7 10"/>
              <path class="direction" d="${s[2]}" stroke-width="5"/>`).join('')}
            ${strokes.map(s=>`<path class="traced" d="${s[1]}" stroke="#ee4c29" stroke-width="19"/>`).join('')}
            <g class="traceLines" stroke="#ee4c29" stroke-width="16"></g>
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
  const traceLines=find('.traceLines'),freeLines=find('.freeLines'),undo=find('#writeUndo'),finish=find('#writeFinish')
  const examples=[...root.querySelectorAll('[data-example]')]
  const lines=[...svg.querySelectorAll('[data-stroke]')].map((guide,i)=>{
    const length=guide.getTotalLength(),last=Math.ceil(length/2.5)
    const samples=Array.from({length:last+1},(_,j)=>guide.getPointAtLength(j*length/last))
    return {guide,length,last,samples,dot:length<1,ink:svg.querySelectorAll('.traced')[i],arrow:svg.querySelectorAll('.direction')[i]}
  })
  // The ü in üe sits to the left of the grid's center. Measure the two
  // dots on the actual guide so the points cannot be tapped out of order.
  const dots=lines.filter(line=>line.dot)
  const dotCenter=dots.length===2?(dots[0].samples[0].x+dots[1].samples[0].x)/2:null
  const notes=[],distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  let stroke=0,progress=0,free=false,signed=false,frame=0,pointer=null,ink=null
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
      // The ideal path belongs to the demo. The child's ink stays under the finger.
      line.ink.style.display='none'
      line.arrow.style.display=i<stroke||((strokes.length>2||id==='j')&&i>stroke)?'none':''
      line.arrow.setAttribute('stroke',i===stroke?'#11b971':'#f9a338')
    })
    point.style.display=current?'':'none'
    pen.hidden=!current||!!progress
    if(current){
      mark(current.samples[progress])
      const start='<span class="green">绿点</span>'
      const dotHint=dotCenter!==null?strokes[stroke][3]+'的'+start:'轻轻点一下'+start
      note.innerHTML=progress?'从'+start+'接着描':current.dot?dotHint:'从'+start+'开始，'+strokes[stroke][3]
    }else note.textContent='写好啦！'
  }
  function showFree(){
    pen.hidden=true
    // Dots count as strokes but have no travel. The body of i is only 65 units high.
    const enough=notes.reduce((sum,n)=>sum+n.length,0)>(id==='i'?40:80) && notes.length>=lines.length
    undo.disabled=!notes.length
    finish.disabled=!enough||signed
    note.textContent=signed?'写好啦！':!notes.length?'试着写一写 '+glyph:enough?'写好后，点一下完成':'再写一写 '+glyph
  }
  function refresh(){
    Object.assign(pad.dataset,{mode:free?'free':'trace',demo:'false',stroke,progress,done:free?signed:stroke===lines.length})
    find('.practice .head').textContent=free?'自己写':'描一描'
    find('.copyLines').style.display=free?'none':''
    traceLines.style.display=free?'none':''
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
    traceLines.style.display='none'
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
    ink=null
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
  // Both coordinates are in viewport CSS pixels. Measure the inner SVG, not
  // the bordered pad, so page zoom and rotation do not require saved offsets.
  function local(e,rect=svg.getBoundingClientRect()){
    const box=svg.viewBox.baseVal
    return {
      x:box.x+(e.clientX-rect.left)*box.width/rect.width,
      y:box.y+(e.clientY-rect.top)*box.height/rect.height
    }
  }
  function beginInk(p){
    const path=document.createElementNS(svg.namespaceURI,'path')
    const d='M'+p.x+' '+p.y+'l.1 0'
    path.setAttribute('d',d)
    ink={path,d,length:0,last:p}
    if(free){
      freeLines.appendChild(path)
      notes.push(ink)
      signed=false
      pad.dataset.done='false'
      showFree()
    }else{
      path.dataset.index=stroke
      traceLines.appendChild(path)
      point.style.display='none'
    }
  }
  function extendInk(p,end){
    // Compare to the last point actually painted. Slow pen samples can each
    // be much smaller than a pixel, and must accumulate instead of disappearing.
    const jump=distance(ink.last,p)
    if(jump<(end ? .01 : .6))return
    ink.length+=jump
    ink.last=p
    ink.d+='L'+p.x.toFixed(1)+' '+p.y.toFixed(1)
    ink.path.setAttribute('d',ink.d)
  }
  // Search locally, in order, to prevent skipping the middle of a loop.
  function draw(p,end=false){
    if(free){extendInk(p,end);return}
    const line=lines[stroke]
    let best=progress,dist=distance(line.samples[best],p)
    // After leaving the guide, return to the green point before searching
    // forward. Otherwise a re-entry far ahead could skip part of a stroke.
    const limit=ink||dist<=24?Math.min(line.last,progress+17):progress
    for(let i=progress+1;i<=limit;i++){
      const d=distance(line.samples[i],p)
      if(d<dist){best=i;dist=d}
    }
    if(dist<=24){
      if(ink)extendInk(p,end)
      else beginInk(p)
      progress=best
      pad.dataset.progress=String(progress)
    }else if(ink){
      // Break the line on a detour instead of connecting across the grid.
      ink=null
      mark(line.samples[progress])
      point.style.display=''
    }
    // Wait for lift-off so the last part of a correct stroke is inked too.
    if(end&&progress>=line.last*.82&&line.length*(1-progress/line.last)<15)next()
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
    if(!free){
      const line=lines[stroke]
      if(!line)return
      // Keep the vertical tolerance for little fingers, but don't accept the
      // same tap between the two dots of ü twice.
      const wrongSide=dotCenter!==null&&line.dot&&
        (line===dots[0]?p.x>=dotCenter-3:p.x<=dotCenter+3)
      if(wrongSide||distance(line.samples[progress],p)>32){
        if(progress&&distance(line.samples[0],p)<29){
          progress=0
          traceLines.querySelectorAll('[data-index="'+stroke+'"]').forEach(path=>path.remove())
        }
        else{
          note.innerHTML='先找<span class="green">绿点</span>哦！'
          api.speak('traceDot')
          return
        }
      }
      pen.hidden=true
      note.textContent='跟着箭头慢慢描'
    }
    beginInk(p)
    if(!free&&lines[stroke].dot){next();return}
    pointer=e.pointerId
    svg.setPointerCapture(pointer)
  }
  svg.onpointermove=e=>{
    if(e.pointerId!==pointer)return
    const rect=svg.getBoundingClientRect()
    const coalesced=e.getCoalescedEvents?.()
    for(const event of coalesced?.length?coalesced:[e])draw(local(event,rect))
  }
  svg.onpointerup=e=>{
    if(e.pointerId!==pointer)return
    draw(local(e),true)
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
    else{stroke=0;progress=0;traceLines.replaceChildren()}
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
