'use strict'
;(() => {
  // Grow a connected tree from the start. Every added cell has exactly one
  // parent, so every carrot on the unique start-to-goal trail is compulsory.
  function garden(cols, rows, start, goal, level) {
    const count = cols * rows
    const around = Array.from({length:count}, (_,i)=>[
      i%cols ? i-1 : -1, (i+1)%cols ? i+1 : -1, i-cols, i+cols
    ].filter(n=>n>=0 && n<count))
    const pick = a=>a[Math.floor(Math.random()*a.length)]
    const desired = [6,10,16][level]
    let best
    for(let attempt=0;attempt<24;attempt++){
      const links = around.map(()=>[]), active = [start]
      while(active.length){
        const here = pick(active)
        const next = pick(around[here].filter(i=>!links[i].length))
        if(next===undefined)active.splice(active.indexOf(here),1)
        else {
          links[here].push(next)
          links[next].push(here)
          active.push(next)
        }
      }
      // Walk the tree once from the exit. The hint still works in a dead end.
      const onward = [], queue = [goal]
      onward[goal]=goal
      for(const i of queue){
        for(const n of links[i])if(onward[n]===undefined){
          onward[n]=i
          queue.push(n)
        }
      }
      const path=[]
      for(let i=start;i!==goal;i=onward[i]) path.push(onward[i])
      const forks=path.filter(i=>links[i].length>=3).length
      const penalty=Math.abs(path.length-desired)+Math.max(0,2+level-forks)
      if(!best || best.penalty>penalty)best={links,onward,path,penalty}
      if(!penalty)break
    }
    return best
  }

  // Toy parts in 100-unit squares. All paint and silhouettes stay in the
  // document so that neither external textures nor image decoding are needed.
  const parts=`
  <defs>
    <linearGradient id="mz-sand" x2="0" y2="1">
      <stop stop-color="#ffefc1"/><stop offset=".6" stop-color="#ffe5aa"/><stop offset="1" stop-color="#ffda91"/>
    </linearGradient>
    <radialGradient id="mz-bush" cx=".35" cy=".15" r=".92">
      <stop stop-color="#c5ef54"/><stop offset=".4" stop-color="#94d739"/><stop offset="1" stop-color="#56ae29"/>
    </radialGradient>
    <radialGradient id="mz-fur" cx=".38" cy=".25" r=".8">
      <stop stop-color="white"/><stop offset=".6" stop-color="#fffaf0"/><stop offset=".86" stop-color="#f8e1ce"/><stop offset="1" stop-color="#dfb99e"/>
    </radialGradient>
    <radialGradient id="mz-pink" cy=".8" r="1">
      <stop stop-color="#ffc7bd"/><stop offset=".68" stop-color="#ff9599"/><stop offset="1" stop-color="#ce5f65"/>
    </radialGradient>
    <radialGradient id="mz-cheek">
      <stop stop-color="#ff8584"/><stop offset=".6" stop-color="#ff9897" stop-opacity=".87"/><stop offset="1" stop-color="#ff9396" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mz-orange" cx=".28" cy=".2" r=".9">
      <stop stop-color="#ffd850"/><stop offset=".46" stop-color="#ff9211"/><stop offset=".86" stop-color="#ff6714"/><stop offset="1" stop-color="#cf4313"/>
    </radialGradient>
    <linearGradient id="mz-green" x2=".34" y2="1">
      <stop stop-color="#cff94a"/><stop offset=".4" stop-color="#81d728"/><stop offset=".86" stop-color="#39a82e"/><stop offset="1" stop-color="#177c35"/>
    </linearGradient>
    <g id="mz-tuft">
      <ellipse cy="2" rx="14" ry="12" fill="#62b224"/>
      <ellipse rx="14" ry="12" fill="url(#mz-bush)"/>
      <path d="M-9-5Q-2-12 5-7Q-3-8-9-5" fill="#dafa65"/>
      <ellipse cx="4" cy="5" rx="4.4" ry="2.2" fill="#489e2b" opacity=".38" transform="rotate(-35 4 5)"/>
    </g>
    <g id="mz-flower">
      <ellipse cy="3" rx="9" ry="8" fill="#2f8419" opacity=".4"/>
      <g fill="currentColor">
        <ellipse cy="-5.4" rx="3.8" ry="5"/>
        <ellipse cy="-5.4" rx="3.8" ry="5" transform="rotate(72)"/>
        <ellipse cy="-5.4" rx="3.8" ry="5" transform="rotate(144)"/>
        <ellipse cy="-5.4" rx="3.8" ry="5" transform="rotate(216)"/>
        <ellipse cy="-5.4" rx="3.8" ry="5" transform="rotate(288)"/>
      </g>
      <circle cy=".8" r="4.4" fill="#ec8510"/><circle cy="-.4" r="4" fill="#ffc31e"/>
      <ellipse cy="-2" cx="-1.4" rx="1.6" ry="1" fill="#fff5a1"/>
    </g>
    <g id="mz-sprig">
      <path d="M0 5Q-15 7-14-6Q-2-8 0 5M0 5Q-1-9 12-12Q17 1 0 5" fill="url(#mz-green)" stroke="#6eb637" stroke-width=".8"/>
      <path d="M0 5L-8-2M0 5L9-7" stroke="#4fa926" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <g id="mz-ear">
      <ellipse rx="10.8" ry="23.2" fill="url(#mz-fur)" stroke="#da9c8b" stroke-width="1.2"/>
      <ellipse cy=".8" rx="6.3" ry="17.8" fill="url(#mz-pink)"/>
    </g>
    <g id="mz-eye">
      <ellipse rx="4.8" ry="6.2" fill="#391918"/>
      <ellipse cy="-.4" rx="4.3" ry="5.2" fill="#27191b"/>
      <circle cx="-1.25" cy="-2.1" r="1.85" fill="white"/>
      <circle cx="1.4" cy="2.2" r=".8" fill="#ffe4ce"/>
    </g>
    <g id="mz-rabbit">
      <use href="#mz-ear" transform="translate(33 20) rotate(-20)"/>
      <use href="#mz-ear" transform="translate(66 19) rotate(15)"/>
      <ellipse cx="50" cy="66" rx="23" ry="16" fill="#dc4d57"/>
      <path fill="url(#mz-fur)" stroke="#cb8467" stroke-width="1.3" d="M50 23C26 23 14 44 14 59C14 87 86 87 86 59C86 44 74 23 50 23Z"/>
      <ellipse fill="url(#mz-cheek)" cx="27.5" cy="60" rx="8" ry="7.2"/>
      <ellipse fill="url(#mz-cheek)" cx="72.5" cy="60" rx="8" ry="7.2"/>
      <use href="#mz-eye" x="34" y="50"/><use href="#mz-eye" x="66" y="50"/>
      <path d="M30 39q3-3 6-2M64 37q4-1 6 2" fill="none" stroke="#834834" stroke-linecap="round" stroke-width="2"/>
      <path d="M41 59Q50 62 59 59C58 73 42 73 41 59" fill="#7c2827"/>
      <path d="M44 66Q50 61 56 66Q50 73 44 66" fill="#f67879"/>
      <rect x="47" y="58" width="6" height="4.5" rx="1.6" fill="#fffefa"/>
      <path d="M41 58Q44 62 50 58Q55 62 59 58" fill="none" stroke="#68291e" stroke-linecap="round" stroke-width="1.2"/>
      <path d="M45.5 53C45.5 50 54.5 50 54.5 53Q50 61 45.5 53" fill="url(#mz-pink)" stroke="#eb6b68"/>
      <ellipse cx="48.2" cy="52.4" rx="1.5" ry=".74" fill="#ffdad7"/>
      <g stroke="#cb8467" stroke-width="1.2" fill="url(#mz-fur)">
        <ellipse cx="33" cy="76" rx="9" ry="8"/><ellipse cx="67" cy="76" rx="9" ry="8"/>
      </g>
    </g>
    <g id="mz-root" transform="rotate(26 50 50)">
      <path d="M50 40Q28 35 27 22Q28 12 38 19L44 25Q38 8 48 8Q57 7 55 26Q63 10 71 17Q78 25 50 40Z" fill="url(#mz-green)" stroke="#389428" stroke-width="1.6"/>
      <path d="M50 87C45 87 30 58 32 44C34 28 64 27 68 43C71 57 56 87 50 87Z" fill="url(#mz-orange)" stroke="#cf5411" stroke-width="1.6"/>
      <g stroke-linecap="round" fill="none">
        <path d="M33 49Q38 51 42 50M65 55Q62 58 56 58M39 66L46 67" stroke="#db5813" stroke-width="2.7"/>
        <path d="M38 43Q40 38 46 38" stroke="#fff39a" stroke-width="3"/>
      </g>
    </g>
    <g id="mz-paw" fill="currentColor">
      <ellipse cx="40" cy="44" rx="4.3" ry="5.5" transform="rotate(-18 40 44)"/>
      <ellipse cx="50" cy="39" rx="4.3" ry="5.8"/>
      <ellipse cx="60" cy="44" rx="4.3" ry="5.5" transform="rotate(18 60 44)"/>
      <path d="M39 58Q50 37 61 58C66 69 55 63 50 63S34 69 39 58"/>
    </g>
  </defs>`

  function landscape(cols, rows, links){
    const w=cols*100, h=rows*100
    let walls='', plants='', petals='', dust=''
    const tips=new Set()
    function hedge(x,y,dx,dy,outer){
      if(!outer) walls+='M'+x+' '+y+'l'+dx+' '+dy
      tips.delete(x+','+y)
      tips.add((x+dx)+','+(y+dy))
      for(let k=0;k<5;k++){
        const a=x+k*dx/5+Math.round(Math.random()*4-2)
        const b=y+k*dy/5+Math.round(Math.random()*4-6)
        plants+=`<use href="#mz-tuft" x="${a}" y="${b}"/>`
        if((k===2 || k===4)&&Math.random()<(outer ? .39 : .2)){
          const color=['#fffef4','#ff8998','#fefef6','#efd1ff'][Math.floor(Math.random()*4)]
          const kind=Math.random()<.35?'sprig':'flower'
          petals+=`<use href="#mz-${kind}" color="${color}" transform="translate(${a} ${b-3}) rotate(${Math.round(Math.random()*40)-20}) scale(${outer?1:.8})"/>`
        }
      }
    }
    for(let i=0;i<links.length;i++){
      const x=i%cols*100, y=Math.floor(i/cols)*100
      if(!x)hedge(x,y,0,100,true)
      if(!y)hedge(x,y,100,0,true)
      if(!links[i].includes(i+1))hedge(x+100,y,0,100,x+100===w)
      if(!links[i].includes(i+cols))hedge(x,y+100,100,0,y+100===h)
      for(let k=0;k<4;k++){
        const cx=x+25+Math.floor(Math.random()*50), cy=y+26+Math.floor(Math.random()*48)
        dust+=`<ellipse cx="${cx}" cy="${cy}" rx="${k+1}" ry="${k*.42+.8}" fill="${k%2?'#fff7d0':'#dfac68'}" opacity=".65"/>`
      }
    }
    // Round the exposed cut ends of the hedges.
    for(const point of tips){
      const [x,y]=point.split(',').map(Number)
      if(x<w && y<h)plants+='<use href="#mz-tuft" x="'+x+'" y="'+(y-5)+'"/>'
    }
    walls+=`M18 0H${w-18}q18 0 18 18V${h-18}q0 18-18 18H18q-18 0-18-18V18Q0 0 18 0Z`
    const base=`width="${w+34}" height="${h+34}" x="-17" rx="36"`
    return `<svg class="maze-garden" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      ${parts}<rect ${base} y="2" fill="#54770c" opacity=".35"/>
      <rect ${base} y="-2" fill="#9d622c"/><rect ${base} y="-5" fill="#df994d"/>
      <rect ${base} y="-10" fill="url(#mz-sand)"/>${dust}
      <g stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="${walls}" transform="translate(0 7)" stroke="#a67d37" opacity=".33" stroke-width="36"/>
        <path d="${walls}" transform="translate(0 6)" stroke="#357e2d" stroke-width="34"/>
        <path d="${walls}" transform="translate(0 2)" stroke="#559d1e" stroke-width="34"/>
        <path d="${walls}" transform="translate(0 -3)" stroke="#a1d936" stroke-width="31"/>
      </g>${plants}${petals}
    </svg>`
  }

  window.islandGames[4]=function playMaze(api){
    const {root,level}=api
    const portrait=root.clientHeight>root.clientWidth
    // Short landscape phones get a wider garden instead of tiny targets.
    const wide=root.clientHeight<300 && root.clientWidth>2.3*root.clientHeight
    const cols=wide?[6,8,9][level]:(portrait?3:5)+level
    const rows=wide?2+level:(portrait?5:3)+level
    const start=(rows-1)*cols, goal=cols-1, total=2+level
    const {links,onward,path}=garden(cols,rows,start,goal,level)
    const carrots=new Set(Array.from({length:total},(_,n)=>path[Math.round(path.length*(n+1)/total)-1]))
    const field=document.createElement('div')
    field.className='maze-field'
    field.style.setProperty('--cols',cols)
    field.style.setProperty('--rows',rows)
    Object.assign(field.dataset,{cols,rows,goal})
    field.setAttribute('role','group')
    field.setAttribute('aria-label','小兔走迷宫，可以点小路、拖动小兔，或按方向键。')
    field.innerHTML=landscape(cols,rows,links)+links.map((neighbors,i)=>{
      const reward=carrots.has(i)?`<svg class="maze-carrot" viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="46" cy="75" rx="20" ry="5.5" fill="#ae711b" opacity=".27"/>
        <g class="maze-prize">
          ${i===goal?'<path d="M21 65V14Q29 18 48 12L42 21L48 29Q29 35 21 31Z" stroke="#935d2b" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M20 32V13Q29 17 48 11L42 20L48 28Q29 34 20 32Z" fill="#ff575b"/><circle cx="20" cy="12" r="4.5" fill="#f9ad19"/><path fill="white" d="M28 21l4 4 7-8-6 12-7-6Z"/>':''}
          <use href="#mz-root" transform="${i===goal?'translate(3 0)':'translate(8 8) scale(.84)'}"/>
        </g></svg>`:''
      return `<button type="button" class="maze-cell${reward?' has-carrot':''}" data-cell="${i}" data-links="${neighbors.join(' ')}" tabindex="-1">
        <svg class="maze-paw" viewBox="0 0 100 100" aria-hidden="true"><use href="#mz-paw"/></svg>
        ${reward}
        <svg class="maze-way" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" stroke="#fff" stroke-linejoin="round" stroke-width="2" d="M-7 40Q-7 35-2 38L10 47Q13 50 10 53L-2 62Q-7 65-7 60L-4 50Z"/></svg>
      </button>`
    }).join('')+`<div class="maze-runner">
      <svg aria-hidden="true" viewBox="0 0 100 100"><ellipse cx="50" cy="80" rx="32" ry="8" fill="#9c571c" opacity=".38"/>
        <g class="maze-bunny"><use href="#mz-rabbit"/></g>
      </svg></div>`
    const cells=Array.from(field.querySelectorAll('.maze-cell'))
    const runner=field.querySelector('.maze-runner')
    const bunny=runner.querySelector('svg')
    const angle={1:0,[-1]:180,[cols]:90,[-cols]:-90}
    const directions={1:'右',[-1]:'左',[cols]:'下',[-cols]:'上'}
    let current=start, done=0, drag=null, hop=null
    const trail=[start]
    const row=i=>Math.floor(i/cols)
    const col=i=>i%cols
    function draw(){
      field.dataset.current=current
      runner.style.transform=`translate(${col(current)*100}%,${row(current)*100}%)`
      cells.forEach((button,i)=>{
        const open=links[current].includes(i)
        button.classList.toggle('is-open',open)
        button.classList.remove('is-hint')
        button.tabIndex=current===i?0:-1
        if(open)button.style.setProperty('--dir',angle[i-current]+'deg')
        let label='第'+(row(i)+1)+'行第'+(col(i)+1)+'列'
        if(carrots.has(i))label+='，胡萝卜'
        if(i===goal)label+='，终点'
        if(i===current)label+='，小兔，可向'+links[i].map(n=>directions[n-i]).join('、')+'走'
        button.setAttribute('aria-label',label)
      })
    }
    function step(next){
      if(current===goal || !links[current].includes(next))return false
      if(trail[trail.length-2]===next){
        trail.pop()
        cells[next].classList.remove('was-here')
      }else{
        trail.push(next)
        cells[current].classList.add('was-here')
        cells[current].style.setProperty('--trail',(angle[next-current]+90)+'deg')
      }
      current=next
      draw()
      if(api.motion() && bunny.animate){
        hop?.cancel()
        hop=bunny.animate([{transform:'translateY(0)'},{transform:'translateY(-13%)'},{transform:'translateY(0)'}],180)
      }
      if(carrots.delete(next)){
        cells[next].classList.remove('has-carrot')
        cells[next].classList.add('picked')
        api.progress(++done,total)
        api.pop(true)
        if(current===goal){
          api.say('胡萝卜都找到啦！')
          api.later(()=>api.win('小兔找到胡萝卜啦！'),650)
        }else api.say('找到一根啦！继续向小旗走吧！')
      }else{
        api.pop(false)
        api.say(links[current].length===1?'这里没路啦，回头试试！':'点小路，或拖着小兔走吧！')
      }
      return true
    }

    // Allow a child to tap ahead along a clear, straight corridor. Check the
    // entire line first so a tap through a hedge never moves the rabbit.
    function tap(to){
      if(to===current || current===goal)return
      const delta=row(to)===row(current)?Math.sign(to-current):
        col(to)===col(current)?Math.sign(to-current)*cols:0
      for(let i=current;i!==to;i+=delta){
        if(!links[i].includes(i+delta)){
          api.say('看小箭头，点旁边的小路吧！')
          return
        }
      }
      while(current!==to && step(current+delta)){}
    }
    field.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || current===goal)return
      const button=e.target.closest('.maze-cell')
      if(!button)return
      button.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:+button.dataset.cell,pulling:button===cells[current],moved:false}
    })
    field.addEventListener('pointermove',e=>{
      if(!drag?.pulling || drag.id!==e.pointerId)return
      const rect=field.getBoundingClientRect()
      const x=(e.clientX-rect.left)/rect.width*cols, y=(e.clientY-rect.top)/rect.height*rows
      // Sample in board coordinates. The extra .08-cell margin avoids
      // bouncing back and forth under a finger resting on a cell boundary.
      for(;;){
        const dx=x-col(current)-.5, dy=y-row(current)-.5
        const offset=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*cols
        if(Math.max(Math.abs(dx),Math.abs(dy))<.58 || !step(current+offset))break
        drag.moved=true
      }
    })
    field.addEventListener('pointerup',e=>{
      if(!drag || drag.id!==e.pointerId)return
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y
      if(!drag.pulling){
        // A browser can suppress its synthetic click just after a swipe.
        // Handle pointer taps here, reserving click for keyboard/AT activation.
        if(Math.max(Math.abs(dx),Math.abs(dy))<cells[current].clientWidth*.5)tap(drag.from)
      }else if(!drag.moved){
        if(Math.max(Math.abs(dx),Math.abs(dy))>Math.max(10,cells[current].clientWidth*.2)){
          step(current+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*cols))
        }else{
          // Each arrow straddles two squares. Accept both halves as a tap.
          const r=cells[current].getBoundingClientRect()
          const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5
          if(Math.abs(x)>.35 && Math.abs(y)<.23)step(current+Math.sign(x))
          else if(Math.abs(y)>.35 && Math.abs(x)<.23)step(current+Math.sign(y)*cols)
        }
      }
      drag=null
    })
    function cancelPointer(e){if(drag?.id===e.pointerId)drag=null}
    field.addEventListener('pointercancel',cancelPointer)
    field.addEventListener('lostpointercapture',cancelPointer)
    function interrupt(){drag=null}
    window.addEventListener('resize',interrupt)
    document.addEventListener('visibilitychange',interrupt)
    field.addEventListener('click',e=>{
      const cell=e.target.closest('.maze-cell')
      if(cell && !e.detail)tap(+cell.dataset.cell)
    })
    function keydown(e){
      const delta={ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1}[e.key]
      if(!delta || current===goal || e.ctrlKey || e.metaKey || e.altKey)return
      e.preventDefault()
      step(current+delta)
      cells[current].focus({preventScroll:true})
    }
    document.addEventListener('keydown',keydown)
    api.hint(()=>{
      if(current===goal)return
      cells[onward[current]].classList.add('is-hint')
      api.say('看，金色的小脚印在给你带路呢！','hint4')
    })
    draw()
    root.append(field)
    api.progress(0,total)
    api.say('顺着小路，带小兔去找胡萝卜吧！','intro4')
    return ()=>{
      window.removeEventListener('resize',interrupt)
      document.removeEventListener('visibilitychange',interrupt)
      document.removeEventListener('keydown',keydown)
      hop?.cancel()
      field.remove()
    }
  }
})()
