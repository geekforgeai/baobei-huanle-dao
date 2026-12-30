'use strict'
;(() => {
  // Both pictures share the exact same illustration. Each object has two
  // possible states and an invisible, symmetric hit target in both panels.
  const shapes = {
    sun:'<g fill="none" stroke="#ffac13" stroke-linecap="round" stroke-width="8">'+
      Array.from({length:10},(_,i)=>'<path d="M50 4V12" transform="rotate('+i*36+' 50 50)"/>').join('')+
      '</g><circle cx="50" cy="50" r="31" fill="#ff9b13"/><circle cx="50" cy="48" r="30" fill="#ffe43b"/><path d="M30 35Q35 25 48 24" fill="none" stroke="#fffab5" stroke-width="5" stroke-linecap="round"/><g fill="#843916"><circle cx="39" cy="48" r="3.7"/><circle cx="61" cy="48" r="3.7"/><path d="M42 56Q50 72 58 56Z"/></g>',
    balloon:'<path d="M49 55Q62 72 49 79T49 98" fill="none" stroke="#75514b" stroke-width="3"/><path fill="currentColor" d="M50 62C20 51 9 3 50 3S80 51 50 62L57 69H43Z"/><ellipse fill="#fff9" cx="37" cy="21" rx="5" ry="10" transform="rotate(32 37 21)"/>',
    kite:'<path d="M46 53Q35 70 64 76T74 97" fill="none" stroke="#ad6940" stroke-width="3"/><path fill="#ffda35" d="M9 29L49 0 90 29 49 72Z"/><path fill="currentColor" d="M49 0V29H9ZM49 72V29H90ZM49 64V82L64 68V84Z"/>',
    bow:'<path fill="currentColor" d="M50 40C-8 -11 -12 111 50 62C109 111 111-13 50 40Z"/><path fill="#5c274545" d="M48 47L16 39 29 56 47 54 77 42 73 59 46 54Z"/><rect x="37" y="35" width="26" height="29" rx="10" fill="currentColor" stroke="#fff5" stroke-width="3"/><path d="M15 38Q19 27 30 33M66 34Q80 26 83 34" fill="none" stroke="white" opacity=".66" stroke-width="5" stroke-linecap="round"/>',
    flower:'<g fill="currentColor">'+Array.from({length:6},(_,i)=>'<ellipse cx="50" cy="25" rx="16" ry="23" transform="rotate('+i*60+' 50 50)"/>').join('')+
      '</g><circle cx="50" cy="52" r="19" fill="#ea8410"/><circle cx="50" cy="49" r="18" fill="#ffcf24"/><ellipse cx="45" cy="42" rx="7" ry="4" fill="#fff5a2"/>',
    butterfly:'<g fill="currentColor"><path d="M49 44C17-14-18 35 18 54C-2 80 30 101 49 62ZM51 44C83-14 118 35 82 54C102 80 70 101 51 62Z"/></g><path d="M41 23Q56 43 50 58Q49 38 61 22" fill="none" stroke="#713f2a" stroke-width="4"/><ellipse cx="50" cy="53" rx="6" ry="22" fill="#733f33"/><g fill="#fff2a5"><circle cx="25" cy="36" r="9"/><circle cx="75" cy="36" r="9"/><circle cx="27" cy="68" r="6"/><circle cx="73" cy="68" r="6"/></g>',
    ball:'<circle fill="#fff9df" cx="50" cy="50" r="44"/><path fill="currentColor" d="M15 23Q44 16 55 43Q76 14 91 33C79 3 36-5 15 23ZM55 43Q43 69 53 94Q86 89 92 65Q80 45 55 43Z"/><path fill="#0da7db" d="M55 43Q21 40 9 67Q21 88 31 89Q34 66 55 43Z"/><circle cx="55" cy="43" r="9" fill="#ffcb30"/><ellipse fill="#fff9" cx="33" cy="20" rx="11" ry="5" transform="rotate(-28 33 20)"/>',
    apple:'<path fill="none" stroke="#844d25" stroke-width="7" stroke-linecap="round" d="M50 36Q53 20 42 9"/><path d="M50 25Q54 4 78 7Q78 28 50 25Z" fill="#4dbb32"/><path fill="currentColor" d="M50 31C-11 6 11 107 50 90C89 107 111 6 50 31Z"/><ellipse cx="30" cy="45" rx="6" ry="11" fill="#fff9" transform="rotate(34 30 45)"/>',
    boat:'<path d="M5 63H95L78 83H26Z" fill="currentColor"/><path d="M46 4V56H6Z" fill="#fffbee"/><path d="M52 14V56H89Z" fill="#ffcf18"/><path d="M13 69H87" stroke="#fff" stroke-width="4"/>',
    gift:'<path d="M50 26C8-29 4 35 49 30C99 34 86-24 50 26Z" fill="none" stroke="#ffbc09" stroke-width="10"/><rect x="14" y="29" width="72" height="63" rx="7" fill="currentColor"/><path d="M14 49H86" stroke="#7a173d5c" stroke-width="5"/><rect x="8" y="27" width="84" height="21" rx="6" fill="currentColor"/><path d="M50 26V92" stroke="#ffda39" stroke-width="15"/>'
  }
  const red='#ff3e51', blue='#307bea', orange='#ff791a', pink='#ff4da4', violet='#9254ee', green='#66c819'
  // Native quadrant coordinates, diameter, and the two possible objects.
  const sky=(x,y)=>[x,y,105,['sun'],null]
  const air=(x,y)=>[x,y,116,['balloon',red],['kite',violet]]
  const flying=(x,y)=>[x,y,84,['butterfly',pink],null]
  const ribbon=(x,y)=>[x,y,90,['bow',red],null]
  const ground=(x,y)=>[x,y,90,['ball',red],['gift',blue]]
  const fruit=(x,y)=>[x,y,86,['apple',red],null]
  const pictures=[
    [sky(205,74),air(505,118),ribbon(248,205),flying(159,298),ground(104,444),fruit(550,455)],
    [sky(193,81),air(454,93),ribbon(390,189),[114,300,112,['boat',red],null],ground(128,463),[616,421,100,['flower',pink],['ball',orange]]],
    [sky(500,85),air(138,135),[270,180,85,['flower',red],['bow',violet]],flying(518,208),ground(181,452),fruit(71,397)],
    [sky(218,71),air(480,90),[226,192,88,['bow',pink],null],[505,335,72,['flower',blue],null],ground(111,443),[616,430,95,['gift',red],['apple',green]]]
  ]
  let scene=Math.floor(Math.random()*pictures.length)
  function item(data,piece,key){
    const [x,y,d]=data
    const style='left:'+x/7.24+'%;top:'+y/5.43+'%;width:'+d/7.24+'%'
    if(!piece)return {style,art:''}
    const [shape,color]=piece
    const shade=color?'<defs><radialGradient id="'+key+'" cx=".31" cy=".18" r=".89">'+
      '<stop stop-color="white"/><stop offset=".22" stop-color="'+color+'"/>'+
      '<stop offset=".65" stop-color="'+color+'"/><stop offset="1" stop-color="#722840"/></radialGradient></defs>':''
    const fill=shapes[shape].replaceAll('fill="currentColor"','fill="url(#'+key+')"')
    const art='<svg viewBox="0 0 100 100" aria-hidden="true" style="color:'+(color||orange)+'">'+shade+fill+'</svg>'
    return {style,art}
  }
  window.islandGames[1]=function spot(api){
    const total=[3,4,5][api.level]
    scene=(scene+1+Math.floor(Math.random()*3))%4
    const layout=pictures[scene]
    const ids=layout.map((_,i)=>i)
    for(let i=ids.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[ids[i],ids[j]]=[ids[j],ids[i]]
    }
    const chosen=ids.slice(0,total)
    const swap=layout.map(()=>Math.random()<.5)
    const panels=[]
    const found=new Set()
    const group=document.createElement('div')
    group.className='spot-pair'
    api.root.append(group)
    for(let side=0;side<2;side++){
      const panel=document.createElement('div')
      panel.className='spot-panel'
      panel.setAttribute('role','group')
      panel.setAttribute('aria-label',side?'第二幅图':'第一幅图')
      panel.innerHTML='<canvas width="724" height="543" aria-hidden="true"></canvas>'
      panel.firstChild.getContext('2d').drawImage(api.scenes,724*(scene%2)+1,543*Math.floor(scene/2)+1,722,541,0,0,724,543)
      layout.forEach((data,i)=>{
        const id=chosen.indexOf(i)
        const flip=swap[i]!==Boolean(side&&id!==-1)
        const {art,style}=item(data,data[flip?4:3],'spot-'+side+'-'+i)
        const el=document.createElement(id<0?'span':'button')
        el.className='spot-object'
        el.style.cssText=style
        el.innerHTML=art
        if(id>=0){
          el.dataset.spot=id
          el.setAttribute('aria-label','检查第'+(id+1)+'处')
        }
        panel.append(el)
      })
      panels.push(panel)
      group.append(panel)
    }
    const twins=i=>panels.map(panel=>panel.querySelector('[data-spot="'+i+'"]'))
    function match(id){
      if(found.has(id))return
      found.add(id)
      for(const key of twins(id)){
        key.classList.remove('is-hint')
        key.classList.add('is-found')
        key.setAttribute('aria-label','已找到第'+(id+1)+'处')
        key.setAttribute('aria-disabled','true')
      }
      api.pop(true)
      api.progress(found.size,total)
      const left=total-found.size
      if(!left){
        api.say('全部找齐啦！')
        api.later(()=>api.win('找出了'+total+'处不同！'),660)
      }else api.say('找到啦！还剩'+left+'处。','spotYes')
    }
    group.onclick=e=>{
      if(found.size===total)return
      const hit=e.target.closest('[data-spot]')
      if(hit){match(+hit.dataset.spot);return}
      const panel=e.target.closest('.spot-panel')
      if(!panel)return
      const r=panel.getBoundingClientRect()
      const ring=document.createElement('span')
      ring.className='spot-ripple'
      ring.style.left=(e.clientX-r.left)+'px'
      ring.style.top=(e.clientY-r.top)+'px'
      panel.append(ring)
      api.later(()=>ring.remove(),520)
      api.say('这里一样，再看看别处吧！')
    }
    api.hint(()=>{
      if(found.size===total)return
      const id=chosen.findIndex((_,index)=>!found.has(index))
      for(const target of twins(id))target.classList.add('is-hint')
      api.say('看看两个金圈里有什么不同？','hint1')
    })
    api.progress(0,total)
    api.say('找出'+total+'处不同。两幅图都可以点！','intro1')
  }
})()
