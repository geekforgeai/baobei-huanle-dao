'use strict'
window.islandGames[16]=function playPictures(api){
  // A small set of toy illustrations in a common coordinate system.
  const paint={
    red:['#ffad83','#ff5043','#ef2e32','#b51d25'],
    sun:['#fff697','#ffcf19','#ffa20b','#e36516'],
    lake:['#96f7ff','#21b7fd','#0984e8','#0954aa'],
    pink:['#ffd3e1','#ff96b0','#ff6082','#db395a'],
    leaf:['#e8ff97','#8de351','#35b95e','#108846'],
    satin:['#fff','#fffdf7','#f3e9db','#ceb396'],
    pear:['#ffffbe','#ffe550','#ffb927','#e7970a'],
    nut:['#ffda8c','#ef9b48','#d06828','#954115'],
    cocoa:['#b06732','#713414','#4e210e'],
    metal:['#6287ad','#f4ffff','#88bddd','#daeefe','#477aa0'],
    wax:['#e97313','#ffe58a','#ffbc19','#ff9508','#f1740a'],
    denim:['#acfbff','#61cdff','#1f9efd','#0c73d8'],
    melon:['#ffa6a1','#ff676c','#e43950','#b22446'],
    bark:['#713215','#b46327','#e58843','#ba5520','#793311'],
    timber:['#a2461a','#ffb74d','#e98026','#9e3e12'],
    honey:['#ffe871','#ffbe21','#f98419','#c7470c']
  }
  function gradient(name){
    const stops=paint[name]
    const round=['red','sun','lake','pink','leaf','satin','pear','nut','cocoa'].includes(name)
    const type=round?'radialGradient':'linearGradient'
    const axis=round?'cx=".36" cy=".26" r=".77"':['denim','melon','bark','honey'].includes(name)?'x2="0" y2="1"':''
    return `<${type} id="pic-${name}" ${axis}>${stops.map((v,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${v}"/>`).join('')}</${type}>`
  }
  const fill=k=>k[0]==='#'?k:'url(#pic-'+k+')'
  const oval=(x,y,w,h,k,angle=0)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill(k)}" transform="rotate(${angle} ${x} ${y})"/>`
  const block=(x,y,w,h,r,k)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill(k)}"/>`
  const shape=(d,k)=>`<path d="${d}" fill="${fill(k)}"/>`
  const line=(d,k,w,attr='')=>`<path d="${d}" stroke="${fill(k)}" fill="none" stroke-width="${w}" ${attr}/>`
  const shine=(d,w=4)=>line(d,'#fff',w,'opacity=".7"')
  const stitch=(d,k='#fff')=>line(d,k,2,'stroke-dasharray="4 6" opacity=".88"')
  const glint=(x,y,a)=>oval(x,y,9,3,'#ffffffab',a)
  const eye=(x,y)=>oval(x,y,7.4,9.6,'#422115')+oval(x-2,y-3,2.7,3,'#fff')+oval(x+3,y+3,1.1,1.1,'#fff')
  const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/20})" d="M0-18 6-6 19-5 9 4 12 17 0 11-12 17-9 4-19-5-6-6Z" fill="#fff691" stroke="#fff691" stroke-width="5"/>`
  function eight(){
    const loops='M120 102 C44 101 57 32 120 32 C183 32 196 101 120 102 C39 102 47 188 120 188 C193 188 201 102 120 102'
    return `<g transform="rotate(-5 120 110)">${line(loops,'#af2218',37,'transform="translate(0 5)"')}
      ${line(loops,'#ec3920',37)}${line(loops,'melon',34)}${line(loops,'#ff744f',26,'opacity=".52"')}
      ${shine('M72 49Q85 23 119 23M63 139Q73 99 126 95',7)}
      ${oval(136,25,6,3,'#ffdfd2',10)}${line('M85 166Q99 184 129 181','#ffab88',3)}
    </g>`
  }
  function pencil(){
    return `<g transform="rotate(44 120 110)">
      ${block(91,-7,58,57,15,'pink')}${shine('M100 19V10Q100 2 110 1')}
      ${shape('M91 40H149V175L125 222Q120 232 115 222L91 175Z','nut')}
      ${shape('M91 164H149V175L125 222Q120 232 115 222L91 175Z','#ffdb98')}
      ${shape('M109 166H130L123 219H117Z','#fff2c9')}
      ${shape('M91 41H149V175Q140 155 131 175Q120 155 109 175Q100 155 91 175Z','wax')}
      ${shape('M109 174V42H131V174Q120 156 109 174','#ffd127')}
      ${shine('M98 66V147',5)}
      ${shape('M108 208Q120 201 132 208L125 222Q120 231 115 222Z','#25324c')}
      ${shine('M117 210L119 215',2.5)}
      ${block(88,24,64,33,5,'metal')}
      ${line('M92 31H148M92 49H148','#5f88a9',2)}
      ${shine('M94 33H143M94 51H143',1.75)}
    </g>`
  }
  function cloth(){
    const roll=(x,y,color,edge)=>`<g transform="translate(${x} ${y})">
      ${block(0,0,170,47,20,edge)}${block(0,0,170,42,20,color)}
      ${line('M151 21H26Q13 21 18 31',edge,7)}
      ${line('M152 16H25Q13 16 12 26','#ffffff7d',4)}
    </g>`
    return `<g transform="rotate(4 120 112)">
      ${roll(31,141,'leaf','#108362')}${roll(25,100,'sun','#d07122')}${roll(35,60,'denim','#0762b3')}
      ${shape('M51 62Q16 63 28 45L65 26Q73 22 94 23L184 23Q213 23 211 51L199 164Q174 156 150 177Q121 211 84 191L99 82Q104 61 84 61Z','melon')}
      ${shape('M27 49L60 31Q68 25 82 25H187Q205 28 207 39L187 48Q175 54 173 72Q165 166 144 179Q123 202 84 191L99 83Q103 53 82 53H39Q27 53 27 49Z','#ff7479')}
      ${shape('M172 75Q158 180 124 188L149 177Q164 159 180 60Z','#ce26447a')}
      ${[0,1,2,3,4].map(i=>oval(116-3*i,65+25*i,6,6,'#fff7d4')+oval(148-4*i,59+24*i,6,6,'#fff7d4')).join('')}
      ${[0,1,2,3].map(i=>oval(69+31*i,38,7,4,'#fff7d4')+oval(197-3*i,56+29*i,5,6,'#fff7d4')).join('')}
      ${stitch('M33 49L80 48Q109 48 104 87L91 187Q117 199 146 174Q171 152 194 158L205 58')}
      ${shine('M102 43Q121 38 167 43',3)}
    </g>`
  }
  function rice(){
    let grains=''
    for(let row=0;row<6;row++)for(let i=0;i<5+row;i++){
      const x=120+(i-2-row/2)*15
      const y=47+row*12+Math.abs(i-2-row/2)*4
      grains+=oval(x,y,7,11,'satin',((row*30+43*i)%145)-70)
    }
    return `${oval(120,95,92,20,'#2588d7')}
      ${oval(120,92,80,52,'satin')}${grains}
      ${block(83,174,74,21,7,'denim')}
      ${shape('M28 94Q120 116 212 94Q200 187 120 187Q40 187 28 94Z','satin')}
      ${shape('M30 104Q117 124 210 104L204 125Q123 146 36 125Z','denim')}
      ${line('M44 140Q122 157 196 140','#3689d3',4)}
      ${line('M31 95Q117 116 209 95','#fff',9)}
      ${shine('M52 107Q58 143 90 161',6)}
      ${oval(177,191,7,12,'satin',39)}${oval(198,182,7,12,'satin',69)}${oval(210,198,7,12,'satin',-68)}
    `
  }
  function wood(){
    const log=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">
      ${block(0,0,137,64,29,'bark')}
      ${line('M17 17Q42 20 60 15M66 15L90 14M27 45Q53 40 86 42M10 32H33M50 28H91','#8c3c1b',4)}
      ${line('M29 9H68M12 24H38M47 35H86','#ffc875',3)}
      ${oval(113,32,31,32,'#894219')}${oval(113,30,27,28,'#ffdf99')}${oval(113,30,21,22,'#e09546')}
      ${oval(114,30,18,18,'#ffdf99')}${oval(114,30,12,12,'#df873f')}${oval(115,30,9,9,'#ffdc8c')}${oval(115,30,4,4,'#db8442')}
      ${line('M138 22L128 31','#b46b34',2.4)}
    </g>`
    return `${log(99,101,-12)}${log(13,142,-10)}
      ${line('M60 34L81 74','#844328',19)}${oval(59,33,10.5,7,'#f9c578',-34)}
      ${shape('M70 48Q72 14 123 15Q105 55 70 48Z','leaf')}
      ${line('M70 48Q85 30 102 26','#517f26',2.8)}
      ${log(32,61,5)}`
  }
  function bunny(){
    const ear=(x,r)=>`<g transform="rotate(${r} ${x} 86)">${oval(x,52,20,47,'satin')}${oval(x,52,11,36,'pink')}</g>`
    return `${ear(96,-17)}${ear(144,15)}
      ${oval(173,161,21,21,'satin')}
      ${oval(121,152,52,47,'satin')}${oval(121,161,32,31,'#fff')}
      ${oval(82,183,21,24,'satin',-33)}${oval(159,183,21,24,'satin',33)}
      ${oval(80,184,12,13,'#ffafac',-33)}${oval(161,184,12,13,'#ffafac',33)}
      ${oval(164,151,15,20,'satin',25)}${oval(76,151,15,20,'satin',-25)}
      ${oval(120,143,38,10,'melon')}
      ${shape('M50 108Q50 51 120 51Q191 51 191 108Q191 146 120 146Q50 146 50 108Z','satin')}
      ${eye(88,98)}${eye(152,98)}
      ${oval(74,116,13,7,'#ffafac')}${oval(166,116,13,7,'#ffafac')}
      ${line('M106 115 Q112 124 120 115 Q126 124 134 115 M120 114V111','#76432e',3)}
      ${shape('M111 108Q109 102 120 102Q131 102 129 108L123 113Q120 116 117 113Z','pink')}
      ${oval(116,105,2.5,1.3,'#fff')}`
  }
  function pear(){
    return `${line('M128 65Q122 28 142 13','#9b5623',12)}${line('M124 50Q124 29 137 15','#cf8d47',3)}
      ${shape('M126 35Q69 64 48 10Q100-1 126 35Z','leaf')}${line('M127 35L80 21','#389331',3)}
      ${shape('M120 47C171 43 152 75 181 107C220 151 185 201 119 201C50 201 21 152 60 109C84 82 76 47 120 47Z','pear')}
      ${shape('M61 166Q91 195 151 187Q181 178 197 152Q182 210 98 199Q76 196 61 166Z','#e78b122d')}
      ${shine('M97 74Q105 61 118 61',6)}${glint(68,128,-57)}
      ${oval(65,141,3,3,'#fff')}${[[132,112],[148,151],[122,160],[164,133],[165,158],[111,145],[100,168],[85,143]].map(([x,y])=>oval(x,y,2.3,2.6,'#bd7e278e')).join('')}`
  }
  function horse(){
    const leg=(x,y,k)=>block(x,y,24,49,8,k)+block(x-1,y+31,26,18,6,'cocoa')
    return `${shape('M166 109C225 77 211 141 230 148 Q195 164 195 132 Q195 116 166 121Z','cocoa')}
      ${leg(101,143,'#ab5421')}${leg(165,143,'#ab5421')}
      ${oval(135,132,65,41,'nut')}${leg(75,153,'nut')}${leg(146,153,'nut')}
      ${shape('M107 100L173 99L165 135Q145 152 118 138Z','melon')}
      ${stitch('M115 108L122 133Q155 145 161 126L164 108')}${oval(142,105,35,9,'cocoa')}
      ${shape('M70 113L91 55L120 66Q107 100 139 115L101 157L72 150Z','nut')}
      ${oval(119,78,17,33,'cocoa',-5)}${oval(113,62,20,26,'cocoa',-8)}
      ${oval(57,37,12,24,'nut',-31)}${oval(91,34,13,25,'nut',28)}
      ${oval(89,35,7,17,'#ffbf94',28)}
      ${oval(70,82,50,51,'nut',8)}
      ${shape('M86 39Q54 20 32 35Q17 42 23 58Q39 50 60 53L73 47Q79 61 98 57Z','cocoa')}
      ${eye(39,78)}${eye(86,76)}${oval(97,94,10,6,'#fe985f')}
      ${oval(55,109,46,29,'#ffe1af')}${oval(30,101,4.1,5.8,'#87452b',-15)}${oval(66,101,4.2,5.9,'#87452b',15)}
      ${line('M44 119Q52 126 64 117','#93552c',3)}
      ${shine('M36 36L54 33',3)}`
  }
  function shirt(){
    const shirt='M87 31 Q119 50 153 31 L183 40 Q191 42 196 50 L226 87 Q228 94 221 100 L199 115 Q191 118 186 111 L178 100 L178 181 Q174 198 120 195 Q60 196 61 181 L61 101 L50 115 Q46 119 39 113 L19 99 Q8 91 15 83 L48 44 Q52 41 57 40Z'
    return `${shape(shirt,'#0349ad')}${line(shirt,'#084c9f',4)}
      <g transform="translate(0 -4)">${shape(shirt,'denim')}
      ${shape('M87 31Q119 46 153 31Q152 59 120 61Q90 59 87 31Z','#1167ba')}
      ${line('M87 31Q94 61 120 60Q150 59 153 31','#fff',9)}
      ${line('M62 179Q120 187 177 179M22 77L56 104 M183 104L217 78','#fff',9)}
      ${line('M61 109V72M178 109V72','#095ec189',3)}
      ${star(120,116,26)}${shine('M76 44L56 50L39 69',6)}${shine('M70 108V154',4)}</g>`
  }
  function chair(){
    const leg=(x,y,w,h)=>block(x,y,w,h,8,'timber')
    return `${leg(59,16,17,162)}${leg(163,16,17,162)}
      ${line('M68 146H172','#a45826',10)}
      ${block(45,15,150,70,18,'#10765c')}${block(45,10,150,65,18,'leaf')}
      ${shine('M55 30Q56 18 72 18H137',5)}
      ${star(120,42,19)}${leg(37,119,21,88)}${leg(182,119,21,88)}
      ${block(27,123,186,26,10,'#128561')}
      ${shape('M31 119L55 97Q60 93 76 93H165Q184 94 187 100L211 120Q217 133 202 134H37Q23 132 31 119Z','leaf')}
      ${shine('M43 124H157',5)}${oval(62,44,4,4,'#279655')}${oval(178,44,4,4,'#279655')}`
  }

  const cards=[
    ['train_ba','八',eight],['train_bi','笔',pencil],['train_bu','布',cloth],
    ['train_mi','米',rice],['train_mu','木',wood],['train_tu','兔',bunny],
    ['train_li','梨',pear],['tone_ma3','马',horse],['tone_yi1','衣',shirt],['tone_yi3','椅',chair]
  ].map(([key,word,art])=>({key,word,art,label:window.islandLines[key],base:key.split('_')[1].slice(0,2)}))
  const marks={
    '\u0304':'M3 10H35','\u0301':'M8 16L30 4','\u030c':'M4 4L19 16L34 4','\u0300':'M8 4L30 16'
  }
  function syllable({label,base}){
    const tone=marks[label.normalize('NFD').slice(-1)]
    const vowel=base[1]==='i'?'ı':base[1]==='a'?'ɑ':base[1]
    return `<span class="picture-sound"><span>${base[0]}</span><span><svg viewBox="0 0 38 20"><path d="${tone}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>${vowel}</span></span>`
  }
  function shuffle(values){
    const copy=[...values]
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[copy[i],copy[j]]=[copy[j],copy[i]]
    }
    return copy
  }
  const total=4+api.level
  const deck=shuffle(cards).slice(0,total)
  // In challenge mode, include at least one same-syllable tone contrast.
  if(api.level===2&&!deck.some(c=>c.base==='yi')){
    deck[Math.floor(Math.random()*total)]=shuffle(cards.filter(c=>c.base==='yi'))[0]
  }
  function choices(question){
    const similarity=c=>Number(c.base[0]===question.base[0])+Number(c.base[1]===question.base[1])
    const others=shuffle(cards.filter(c=>c!==question))
    // Easy contrasts both letters. Middle contrasts one at a time.
    const ranked=others.filter(c=>api.level===2||similarity(c)<=api.level)
    ranked.sort((a,b)=>similarity(b)-similarity(a))
    return shuffle([question,...ranked.slice(0,api.level+1)])
  }

  const game=document.createElement('div')
  game.className='picture-game'
  game.dataset.size=api.level+2
  game.innerHTML=`
    <div class="picture-book">
      <div class="picture-page">
        <span class="picture-rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        <span class="picture-ribbon" aria-hidden="true">${api.icon('star')}</span>
        <svg class="picture-toy" role="img" viewBox="0 0 240 220" stroke-linejoin="round" stroke-linecap="round">
          <defs>${Object.keys(paint).map(gradient).join('')}</defs>
          <ellipse cx="120" cy="201" rx="81" ry="9.5" fill="#b57a2530"/>
          <g class="picture-art"></g>
        </svg>
        <button class="picture-listen"></button>
        <span class="picture-answer"></span>
      </div>
    </div>
    <div class="picture-options" role="group" aria-label="选一个拼音"></div>`
  api.root.append(game)
  const listen=game.querySelector('.picture-listen')
  const tray=game.querySelector('.picture-options')
  const picture=game.querySelector('.picture-toy')
  const art=game.querySelector('.picture-art')
  const answer=game.querySelector('.picture-answer')
  let step=0,question,locked=false,audible
  function repeat(){
    if(!locked)api.say('看图，选拼音！',question.key)
  }
  function sound(enabled){
    audible=enabled
    listen.disabled=!enabled||locked
    listen.setAttribute('aria-label',enabled?'再听一次':'已静音')
    listen.innerHTML=api.icon(enabled?'audio':'mute')
    if(question&&enabled)repeat()
  }
  function deal(){
    locked=false
    question=deck[step]
    Object.assign(game.dataset,{step,target:question.key})
    game.classList.remove('is-right')
    picture.setAttribute('aria-label',question.word)
    art.innerHTML=question.art()
    answer.textContent=''
    listen.disabled=!audible
    tray.innerHTML=choices(question).map(c=>`<button class="picture-pick" data-key="${c.key}" aria-label="${c.label}">${syllable(c)}</button>`).join('')
    repeat()
  }
  tray.onclick=e=>{
    const button=e.target.closest('.picture-pick')
    if(!button||locked||!tray.contains(button))return
    if(button.dataset.key!==question.key){
      button.classList.add('is-try')
      api.later(()=>button.classList.remove('is-try'),500)
      api.say('再看一眼图画。',question.key)
      return
    }
    locked=true
    const focus=tray.contains(document.activeElement)
    listen.disabled=true
    game.classList.add('is-right')
    button.classList.add('is-match')
    for(const b of tray.children)b.disabled=true
    answer.textContent=question.word
    api.pop(true)
    api.progress(step+1,total)
    api.say('找到了，是「'+question.word+'」！',question.key,false)
    api.later(()=>{
      if(++step===total)api.win('给 '+total+' 幅画找到了拼音！')
      else{
        deal()
        if(focus)tray.firstChild.focus({preventScroll:true})
      }
    },1600)
  }
  listen.onclick=repeat
  api.hint(()=>{
    if(locked)return
    tray.querySelector('[data-key="'+question.key+'"]').classList.add('is-hint')
    api.say('点发光的拼音吧！',question.key)
  })
  api.onSound(sound)
  api.progress(0,total)
  deal()
}
