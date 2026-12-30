'use strict'
window.islandGames[15]=function playTones(api){
  const names=['','一声','二声','三声','四声']
  const guide=['','平平的','往上扬','先降再升','往下降']
  const glyphs={ba:'八拔把爸',ma:'妈麻马骂',yi:'衣姨椅亿'}
  const paths=['','M48 90 H226','M48 169 Q131 137 226 81','M48 100 Q121 193 142 174 Q162 162 226 84','M48 84 Q130 133 226 174']
  const marks=['','M4 10H34','M8 17L30 3','M4 4L19 16L34 4','M8 3L30 17']
  const paints=[null,
    ['#1260b5','#068aec','#52d5ff','#c4faff'],
    ['#08795f','#02ac77','#50e68d','#ccffa0'],
    ['#6b39ae','#8a53e9','#c396ff','#fbe4ff'],
    ['#b72c42','#f44955','#ff8d66','#ffe0ae']
  ]
  const game=document.createElement('div')
  game.className='tone-game'
  game.dataset.size=api.level+2
  game.innerHTML='<button class="tone-listen"><span class="tone-speaker"></span><span class="tone-py"></span><span class="tone-meaning"></span></button><div class="tone-slopes" role="group" aria-label="帮小鸡选滑梯"></div>'
  api.root.append(game)
  const listen=game.querySelector('.tone-listen')
  const slopes=game.querySelector('.tone-slopes')
  function shuffle(values){
    const list=[...values]
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[list[i],list[j]]=[list[j],list[i]]
    }
    return list
  }
  // Every round includes all four contours. Extra questions use different pairs.
  const all=[1,2,3,4],total=4+api.level
  const order=api.level?shuffle(all):all
  const extra=shuffle(all.filter(i=>i!==order[3])).slice(0,api.level)
  const families=api.level===0?['ba']:api.level===1?['ma','yi']:shuffle(['ba','ma','yi'])
  const deck=[...order,...extra].map((target,i)=>{
    const other=shuffle(all.filter(n=>n!==target)).slice(0,api.level+1)
    let syllable=families[i%families.length]
    if(i>=4&&families[order.indexOf(target)%families.length]===syllable)syllable=families[(i+1)%families.length]
    return {target,syllable,choices:[...other,target].sort(),key:'tone_'+syllable+target}
  })
  let step=0,question,locked=false,audible=false,showMark=false,frame=0

  function sign(n){
    return `<svg viewBox="0 0 38 20" aria-hidden="true"><path d="${marks[n]}" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  }
  function ticket(){
    const {syllable,target,key}=question
    const reveal=showMark||!audible||!api.level
    const letter=syllable[1]==='i'?(reveal?'ı':'i'):'ɑ'
    game.querySelector('.tone-py').innerHTML=`<span>${syllable[0]}</span><span>${reveal?sign(target):''}${letter}</span>`
    const word=game.querySelector('.tone-meaning')
    word.hidden=!reveal
    word.textContent=glyphs[syllable][target-1]
    listen.setAttribute('aria-label',reveal?'听一听，'+window.islandLines[key]+'，'+word.textContent:'再听一次')
    listen.disabled=locked||!audible
  }
  function chick(id){
    return `<g class="tone-chick">
      <ellipse cx="1" cy="-9" rx="26" ry="5" fill="#713205" opacity=".26"/>
      <g fill="#f7840b" stroke="#c45807" stroke-width="1.3">
        <ellipse cx="17" cy="-13" rx="9" ry="5" transform="rotate(-22 17 -13)"/>
        <ellipse cx="-5" cy="-12" rx="9" ry="5" transform="rotate(-22 -5 -12)"/>
      </g>
      <path d="M-22-19Q-40-30-33-35L-22-31Q-30-53-4-52Q18-52 20-32Q24-14 5-12Q-15-10-22-19Z" fill="url(#belly${id})"/>
      <ellipse cx="3" cy="-24" rx="13" ry="11" fill="#fff1a3"/>
      <ellipse cx="-18" cy="-27" rx="14" ry="8" transform="rotate(-37 -18 -27)" fill="url(#belly${id})" stroke="#eda51d" stroke-width="1.1"/>
      <path d="M-6-61Q-20-77-8-78Q-4-78-1-71Q5-86 11-78L8-69Q24-74 13-62Z" fill="url(#belly${id})" stroke="#f0a217" stroke-width="1.3"/>
      <ellipse cx="2" cy="-48" rx="29" ry="25" fill="url(#belly${id})" stroke="#f5ad23" stroke-width="1.2"/>
      <ellipse cx="-11" cy="-64" rx="9" ry="3" transform="rotate(-20 -11 -64)" fill="white" opacity=".57"/>
      ${[-5,20].map(x=>`<ellipse cx="${x}" cy="-49" rx="4.2" ry="5.5" fill="#472717"/>
      <circle cx="${x-1}" cy="-51" r="1.65" fill="white"/>`).join('')}
      <ellipse cx="-13" cy="-41" rx="6.5" ry="3.8" fill="#ff9365"/>
      <ellipse cx="25" cy="-41" rx="4.2" ry="3" fill="#ff9365"/>
      <path d="M1-43Q8-54 17-43Q11-30 1-43Z" fill="#dd5310"/>
      <path d="M0-44Q8-53 18-44Q13-39 0-44Z" fill="#ff9514"/>
      <path d="M5-46L8-47" fill="none" stroke="#ffe38c" stroke-width="2" stroke-linecap="round"/>
    </g>`
  }
  function toy(n){
    const [low,base,light,shine]=paints[n]
    const [a,b]=[[0,0],[90,90],[169,81],[100,84],[84,174]][n]
    const rail=(y,width,color,other='')=>`<path d="${paths[n]}" transform="translate(0 ${y})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${other}/>`
    return `<button class="tone-slide" data-tone="${n}" style="--rail:${base};--shadow:${low};--shine:${light}" aria-label="第${names[n]}，${guide[n]}">
      <svg class="tone-toy" viewBox="0 -6 272 241" aria-hidden="true">
        <defs>
          <radialGradient id="belly${n}" cx=".36" cy=".24" r=".77">
            <stop stop-color="#fff89b"/><stop offset=".51" stop-color="#ffdf35"/><stop offset=".81" stop-color="#ffbf16"/><stop offset="1" stop-color="#ec8611"/>
          </radialGradient>
          <linearGradient id="post${n}">
            <stop stop-color="#ae5520"/><stop offset=".2" stop-color="#ffb747"/><stop offset=".42" stop-color="#ffe087"/><stop offset=".79" stop-color="#ffa325"/><stop offset="1" stop-color="#be550d"/>
          </linearGradient>
          <linearGradient id="shoe${n}" x2="0" y2="1">
            <stop stop-color="${shine}"/><stop offset=".35" stop-color="${light}"/><stop offset=".75" stop-color="${base}"/><stop offset="1" stop-color="${low}"/>
          </linearGradient>
        </defs>
        <ellipse cx="137" cy="217" rx="124" ry="13" fill="#4a5407" opacity=".25"/>
        ${[[48,a],[226,b]].map(([x,y])=>`<g transform="translate(${x} 0)">
          <rect x="-12" y="${y}" width="24" height="${214-y}" rx="6" fill="url(#post${n})"/>
          <rect x="-29" y="201" width="58" height="20" rx="10" fill="url(#shoe${n})" stroke="${low}" stroke-width="1.5"/>
          <path d="M-19 205H5" stroke="#fff" stroke-width="3.5" opacity=".65" stroke-linecap="round"/>
        </g>`).join('')}
        ${rail(5,41,low)}${rail(1,39,base)}${rail(-4,32,light)}${rail(-13,9,shine)}
        ${rail(-5,16,base)}${rail(-4,12,light,'class="tone-path"')}
        ${rail(7,14,low)}${rail(6,12,base)}${rail(3,5,light)}${rail(2,2.2,shine)}
        <g class="tone-rider" transform="translate(48 ${a})">${chick(n)}</g>
      </svg>
      <span class="tone-badge">${sign(n)}第${names[n]}</span>
    </button>`
  }

  function slide(button){
    const rail=button.querySelector('.tone-path')
    const rider=button.querySelector('.tone-rider')
    const start=performance.now(),length=rail.getTotalLength()
    function ride(now){
      const t=api.motion()?Math.min(1,Math.max(0,(now-start)/1260)):1
      const distance=length*(.5-.5*Math.cos(t*Math.PI))
      const pt=rail.getPointAtLength(distance)
      const next=rail.getPointAtLength(Math.min(length,distance+2))
      const angle=Math.atan2(next.y-pt.y,next.x-pt.x)*22*Math.sin(t*Math.PI)
      rider.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+angle+')')
      if(t<1)frame=requestAnimationFrame(ride)
    }
    ride(start)
  }
  function repeat(){
    if(locked)return
    api.say(audible?'听一听，选滑梯！':'看声调，选滑梯！',question.key)
  }
  function deal(){
    question=deck[step]
    const {target,syllable,choices}=question
    locked=false
    showMark=false
    Object.assign(game.dataset,{target,syllable,step})
    slopes.innerHTML=choices.map(toy).join('')
    slopes.classList.remove('is-done')
    ticket()
    repeat()
  }
  slopes.onclick=e=>{
    const button=e.target.closest('.tone-slide')
    if(!button||locked||!slopes.contains(button))return
    const {target,key}=question
    showMark=true
    if(Number(button.dataset.tone)!==target){
      button.classList.add('is-try')
      api.later(()=>button.classList.remove('is-try'),450)
      ticket()
      api.say('看上面的小调号。',key)
      return
    }
    locked=true
    const focus=slopes.contains(document.activeElement)
    ticket()
    slopes.classList.add('is-done')
    button.classList.add('is-right')
    for(const b of slopes.children)b.disabled=true
    api.progress(step+1,total)
    api.pop(true)
    slide(button)
    api.say('第'+names[target]+'，'+guide[target]+'！',api.level===0?'guide'+target:key,false)
    api.later(()=>{
      if(++step===total)api.win('小鸡滑对了 '+total+' 次，四声都会啦！')
      else{
        deal()
        if(focus)slopes.firstChild.focus({preventScroll:true})
      }
    },api.level===0&&audible?2700:1640)
  }
  listen.onclick=repeat
  api.hint(()=>{
    if(locked)return
    showMark=true
    ticket()
    slopes.querySelector('[data-tone="'+question.target+'"]').classList.add('is-hint')
    api.say('点发光的滑梯吧！',question.key)
  })
  api.onSound(enabled=>{
    audible=enabled
    listen.querySelector('.tone-speaker').innerHTML=api.icon(audible?'audio':'mute')
    if(question){
      ticket()
      if(!locked)repeat()
    }
  })
  api.progress(0,total)
  deal()
  return ()=>cancelAnimationFrame(frame)
}
