'use strict'

window.mountBookPlay = function mountBookPlay(root,api){
  const {id,header,spark,icon,cloud,listen}=api
  const decks={
    a:[['a','o','e','i'],['a','u','v','o'],['a','ai','o','e']],
    o:[['o','i','u','a'],['o','e','i','v'],['o','e','a','u']],
    e:[['i','e','u','a'],['e','o','i','u'],['e','a','o','v']],
    i:[['a','o','i','e'],['i','v','a','o'],['i','u','v','e']],
    u:[['o','e','i','u'],['u','v','o','a'],['u','v','i','e']],
    v:[['a','v','e','o'],['v','u','e','a'],['v','u','i','o']],
    b:[['p','b','d','q'],['b','p','m','f'],['b','d','p','q']],
    // Start with familiar shapes, then introduce similar sounds and letters.
    p:[['m','f','p','s'],['p','b','f','m'],['p','q','b','d']],
    m:[['m','s','t','p'],['m','b','p','f'],['m','n','h','w']],
    f:[['b','m','s','f'],['f','p','m','b'],['f','t','h','l']],
    d:[['f','d','s','m'],['d','t','n','l'],['d','b','q','p']],
    t:[['m','s','d','t'],['t','d','l','n'],['t','f','l','j']],
    n:[['s','b','n','t'],['n','l','t','d'],['n','m','h','l']],
    l:[['l','d','s','m'],['l','n','d','t'],['l','i','j','t']],
    g:[['m','g','l','x'],['g','k','h','d'],['g','q','p','d']],
    k:[['b','m','t','k'],['k','g','h','t'],['k','x','h','l']],
    h:[['h','s','q','t'],['h','g','k','f'],['h','n','m','k']],
    j:[['x','b','j','s'],['j','q','x','g'],['j','i','l','t']],
    q:[['f','q','x','m'],['q','j','x','g'],['q','p','d','b']],
    x:[['j','m','d','x'],['x','j','q','s'],['x','k','y','s']],
    zh:[['zh','m','b','t'],['zh','z','h','r'],['zh','ch','sh','z']],
    ch:[['s','f','ch','b'],['ch','c','h','x'],['ch','zh','sh','c']],
    sh:[['zh','ch','sh','s'],['sh','s','h','x'],['sh','ch','zh','s']],
    r:[['d','r','x','m'],['r','zh','ch','sh'],['r','n','l','h']],
    z:[['t','m','f','z'],['z','c','s','x'],['z','zh','ch','sh']],
    c:[['c','b','t','j'],['c','z','s','x'],['c','ch','s','sh']],
    s:[['b','x','s','n'],['s','z','c','x'],['s','sh','z','zh']],
    // y/i and w/u sound alike in isolation. Don't require an audible distinction.
    y:[['t','y','m','d'],['y','w','j','l'],['y','j','x','v']],
    w:[['r','b','s','w'],['w','y','m','v'],['w','m','x','y']],
    ai:[['ao','ei','ui','ai'],['ai','a','i','ao'],['ai','ei','ie','iu']],
    // From familiar vowels to similar endings and reversed pairs.
    ei:[['a','ei','o','ai'],['ei','e','i','ui'],['ei','ie','ai','er']],
    ui:[['e','ai','ui','o'],['ui','u','i','ei'],['ui','iu','ei','ai']],
    ao:[['ao','i','u','ei'],['ao','a','o','ai'],['ao','ou','ai','iu']],
    ou:[['i','ai','e','ou'],['ou','o','u','ao'],['ou','iu','ao','ui']],
    iu:[['o','iu','ai','e'],['iu','i','u','ou'],['iu','ui','ie','ou']],
    ie:[['a','ou','ie','u'],['ie','i','e','iu'],['ie','ei','ve','er']],
    ve:[['ve','a','o','ai'],['ve','v','e','ie'],['ve','ie','ei','er']],
    er:[['i','ou','a','er'],['er','e','ei','o'],['er','ei','ie','ve']]
  }
  const glyph=s=>s==='g'?'ɡ':s.replaceAll('a','ɑ').replaceAll('v','ü')
  const tips={
    i:'头上有一个点',u:'头上没有点',v:'头上有两个点',
    b:'右下有个圆肚皮',p:'右上有个圆肚皮',m:'并排两个小门洞',f:'小伞把朝上',
    d:'左下有个圆肚皮',t:'小伞把朝下',n:'一个矮矮的小门洞',l:'长长一竖没有点',
    g:'圆圈下有小弯钩',k:'一竖旁边两条斜线',h:'小门左边的竖很高',
    j:'上面一点下面弯',q:'左上有个圆肚皮',x:'两条斜线打个叉',
    zh:'先找 z，再找 h',ch:'先找 c，再找 h',sh:'先找 s，再找 h',r:'小芽向右弯',
    z:'像个小闪电',c:'半圆开口朝右',s:'像条弯弯的小蛇',
    y:'小树杈有长尾巴',w:'下面有两个尖尖',
    ai:'ɑ 在左，i 在右',ei:'e 在左，i 在右',ie:'i 在左，e 在右',
    ui:'u 在左，i 在右',iu:'i 在左，u 在右',
    ao:'ɑ 后有个小圆圈',ou:'小圆圈后面是 u',
    ve:'左边两点，右边 e',er:'e 后面跟着 r'
  }
  // A fixed upright skeleton keeps the distinctions clear across fonts:
  // l and i, j and i, single-storey ɡ and q, and the b/d/p/q family.
  const stems={
    i:'M92 73V119',l:'M92 46V119',j:'M100 73V116Q100 137 79 137',
    u:'M69 73V100C69 130 115 127 115 100M115 73V119',
    g:'M116 60V111Q116 144 74 132 M116 82a24 24 0 1 0 -48 0a24 24 0 1 0 48 0'
  }
  const dots={i:[92],j:[100],v:[75,109]}
  function label(key,t){
    let stem=key==='v'?stems.u:stems[key],bowl=0
    if(['b','d','p','q'].includes(key)){
      const x=key==='b'||key==='p'?68:116
      const low=key==='b'||key==='d'
      stem=`M${x} ${low?'42V119':'57V134'}`
      bowl=low?95:81
    }
    if(stem){
      const isVowel=['i','u','v'].includes(key)
      return `<g class="bounce letter-stroke${isVowel?' vowel':''}"><title>${t}</title>
        <path d="${stem}"/>${bowl?`<circle class="bowl" cx="92" cy="${bowl}" r="24"/>`:''}
        ${(dots[key]||[]).map(x=>`<circle cx="${x}" cy="46" r="9"/>`).join('')}
      </g>`
    }
    const size=t.length>1?70:101
    const y=t==='y'?109:t.length>1?114:124
    return `<text class="bounce" x="92" y="${y}" style="font-size:${size}px">${t}</text>`
  }
  // Keep the tap surfaces still while their illustrations float.
  const places=[
    [42,0,-9,['#ffbeb9','#ff736f','#fa392e','#dd2030'],'Q90 198 93 204T95 223'],
    [295,12,7,['#c3f6ff','#45cfff','#1298ff','#0570d5'],'Q80 204 95 218T103 238'],
    [94,214,6,['#a8fdf6','#55e4b1','#11bc86','#099e62'],'Q110 206 92 220T71 239'],
    [351,216,-7,['#f3c8ff','#cc91ff','#9f60f4','#8140dd'],'Q102 204 96 218T87 238']
  ]
  function balloon(key,index){
    const [x,y,rotation,[lit,color,shade,dim],thread]=places[index]
    const t=glyph(key)
    return `<button type="button" class="pick" data-sound="${key}" aria-label="${t}" style="left:${x}px;top:${y}px;--lag:-${index*.89}s">
      <svg class="balloon" viewBox="0 0 184 206" width="177" aria-hidden="true">
        <defs>
          <radialGradient cx=".3" cy=".23" r=".78" id="bookGloss${index}">
            <stop stop-color="${lit}"/><stop offset=".42" stop-color="${color}"/>
            <stop offset=".8" stop-color="${shade}"/><stop offset=".96" stop-color="${dim}"/><stop offset="1" stop-color="${shade}"/>
          </radialGradient>
          <linearGradient id="bookSheen${index}" x2=".2" y2="1"><stop stop-color="white" stop-opacity=".74"/><stop offset=".41" stop-color="white" stop-opacity="0"/><stop offset=".76" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white" stop-opacity=".22"/></linearGradient>
        </defs>
        <g transform="rotate(${rotation} 92 101)">
          <path d="M92 182 ${thread}" class="bline"/>
          <path d="M92 168L81 185Q80 191 92 191Q104 191 103 185Z" fill="${shade}"/>
          <path id="bookBall${index}" d="M92 179C50 179 6 127 6 82C6 -25 178 -25 178 82C178 127 134 179 92 179" fill="url(#bookGloss${index})"/>
          <use href="#bookBall${index}" fill="url(#bookSheen${index})"/>
          <g fill="white" opacity=".69"><ellipse cx="46" cy="36" rx="18" ry="8.5" transform="rotate(-42 46 36)"/><ellipse cx="25" cy="59" rx="4" ry="6" transform="rotate(22 25 59)"/></g>
          <path d="M151 120Q144 136 132 143" fill="none" stroke="white" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>
        </g>
        ${label(key,t)}
      </svg>
    </button>`
  }
  root.innerHTML=`
    <section class="sheet air">
      ${header('听一听')}
      <div class="airWindow"></div>
      ${cloud(59,202,138)}${cloud(367,251,158)}${cloud(99,303,95)}
      ${spark(142,156,27)}${spark(400,126,29)}${spark(433,149,14)}${spark(136,282,23)}
      <div class="spr free fox"></div>
      <div class="teach place" role="status"></div>
      ${listen('再听一遍','sky')}
    </section>
    <section class="sheet right game">
      ${header('点气球')}
      <div class="choices"></div>
      <div class="pips" role="img"></div>
    </section>`
  const choices=root.querySelector('.choices')
  const hint=root.querySelector('.teach')
  const pips=root.querySelector('.pips')
  const repeat=root.querySelector('.air .cta')
  let wins=0,last=-1,attempts=0,request=0,nextTimer,helpTimer,done=false
  const star=(lit,w=33)=>icon('goldStar',w,'-3 -3 66 66',lit?
    'fill="url(#starColor)" stroke="#ef9413" stroke-width="3"':
    'fill="#d8b88d" stroke="#bf996e" stroke-width="2"')
  function progress(){
    pips.dataset.count=wins
    pips.setAttribute('aria-label','已找到 '+wins+' 个，共 3 个')
    pips.innerHTML=[0,1,2].map(i=>star(i<wins)).join('')
  }
  function stopPrompt(){
    request++
    clearTimeout(helpTimer)
    repeat.classList.remove('reading')
  }
  function guide(){
    const tip=attempts>=2&&tips[id]?'<span class="shape-tip">'+tips[id]+'</span>':''
    hint.innerHTML='找一找　<span class="syll">'+api.glyph+'</span>'+tip
  }
  async function prompt(retry=false){
    if(choices.dataset.phase!=='asking'||done)return
    stopPrompt()
    const ticket=request
    if(!api.sound()){guide();return}
    if(attempts>=2)guide()
    else hint.textContent=retry?'再听听，慢慢找':'你听到了哪个音？'
    repeat.classList.add('reading')
    // Keep matching playable if the browser cannot decode or start audio.
    helpTimer=setTimeout(()=>{if(request===ticket)guide()},3500)
    try{
      if(retry)await api.speak('pyTry')
      if(ticket!==request)return
      const played=await api.speak('py_'+id)
      if(ticket===request&&!played)guide()
    }catch{if(ticket===request)guide()}
    finally{if(ticket===request)stopPrompt()}
  }
  function deal(){
    const keys=decks[id][wins].slice()
    // The first board mirrors the illustration. Every subsequent target moves.
    if(last!==-1){
      keys.splice(keys.indexOf(id),1)
      for(let i=keys.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[keys[i],keys[j]]=[keys[j],keys[i]]
      }
      keys.splice((last+1+Math.floor(Math.random()*3))%4,0,id)
    }
    last=keys.indexOf(id)
    attempts=0
    choices.dataset.phase='asking'
    choices.innerHTML=spark(24,156,23)+spark(242,37,29)+spark(486,66,19)+spark(280,193,24)+spark(517,372,24)+keys.map(balloon).join('')
    repeat.disabled=false
    progress()
    prompt()
  }
  function finish(){
    choices.dataset.phase='won'
    choices.innerHTML=`<div class="victory">
      ${spark(123,76,30)}${spark(398,109,18)}${spark(437,79,35)}
      ${star(true,136)}
      <strong>气球都找到了！</strong>
      <button type="button" class="cta" data-replay>再玩一次</button>
    </div>`
    hint.innerHTML='<span class="syll">'+api.glyph+'</span>，你记住啦！'
    repeat.disabled=false
    choices.querySelector('[data-replay]').onclick=()=>{
      wins=0
      api.pop()
      deal()
    }
  }
  function select(event){
    const button=event.target.closest('[data-sound]')
    if(!button||done||choices.dataset.phase!=='asking')return
    if(button.dataset.sound!==id){
      attempts++
      button.classList.remove('retry')
      void button.offsetWidth
      button.classList.add('retry')
      prompt(true)
      return
    }
    stopPrompt()
    choices.dataset.phase='popping'
    repeat.disabled=true
    wins++
    progress()
    button.classList.add('popped')
    button.insertAdjacentHTML('beforeend',`<i class="burst">${star(true,96)}${spark(4,17,36)}${spark(126,12,25)}${spark(143,103,31)}${spark(9,139,22)}</i>`)
    hint.textContent='找对啦！'
    api.pop()
    const cheer=api.speak('pyYes')
    if(wins===3)api.award()
    const animation=new Promise(resolve=>{nextTimer=setTimeout(resolve,970)})
    Promise.all([animation,cheer]).then(()=>{
      if(!done)(wins===3?finish:deal)()
    })
  }
  function toggleSound(){
    if(choices.dataset.phase==='asking')prompt()
    repeat.hidden=!api.sound()
  }
  function toggleMotion(){
    root.classList.toggle('book-flying',api.motion())
  }
  repeat.onclick=()=>{
    if(choices.dataset.phase==='won')api.speak('py_'+id)
    else prompt()
  }
  choices.addEventListener('click',select)
  root.addEventListener('pausebook',stopPrompt)
  root.addEventListener('resumebook',toggleSound)
  root.addEventListener('soundchange',toggleSound)
  root.addEventListener('motionchange',toggleMotion)
  repeat.hidden=!api.sound()
  toggleMotion()
  deal()
  return ()=>{
    done=true
    stopPrompt()
    clearTimeout(nextTimer)
    choices.removeEventListener('click',select)
    root.removeEventListener('pausebook',stopPrompt)
    root.removeEventListener('resumebook',toggleSound)
    root.removeEventListener('soundchange',toggleSound)
    root.removeEventListener('motionchange',toggleMotion)
    root.classList.remove('book-flying')
  }
}
