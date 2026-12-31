'use strict'
function icon(id,width,view='0 0 60 60',attr=''){
  return '<svg width="'+width+'" viewBox="'+view+'" '+attr+'><use href="#'+id+'"/></svg>'
}
function header(label){
  const trail='<div class="aerial">'+icon('starlet',24,'0 0 28 28','fill="currentColor"')+'</div>'
  return '<header>'+trail+'<div class="head">'+label+'</div>'+trail+'</header>'
}
function spark(x,y,w=26){
 return '<div class="spark" style="top:'+y+'px;left:'+x+'px">'+icon('starlet',w,'0 0 28 28','fill="#fff9b6" stroke="#ffb109" stroke-width="1.7"')+'</div>'
}
function cloud(x,y,w){
  return '<div style="position:absolute;left:'+x+'px;top:'+y+'px;filter:drop-shadow(0 3px 4px #73b9d52a)">'+icon('cloud',w,'0 0 158 65')+'</div>'
}
function listen(s,extra=''){
  return '<button type="button" class="cta place '+extra+'"><i class="spr megaphone"></i>'+s+'</button>'
}
function foot(){
  return '<div class="foot"><div class="footsign"><svg width="65" viewBox="-5 -5 70 70"><use href="#goldStar" stroke="white" stroke-width="10"/><use href="#goldStar" fill="url(#starColor)" stroke="#e9810e" stroke-width="2.5"/><path d="M7 24L19 22Q22 22 24 18L29 6" fill="none" stroke="#fff9bc" stroke-width="3" stroke-linecap="round"/></svg></div></div>'
}

// All text and keys come from this fixed lesson list. Storage only holds ids and flags.
const units={
  b:{glyph:'b',motto:'听广播',initial:'b',final:'a',word:'ba',han:'八'},
  sh:{glyph:'sh',motto:'小狮子',initial:'sh',final:'u',word:'shu',han:'书'},
  a:{glyph:'ɑ',motto:'张大嘴巴',initial:'m',final:'a',word:'ma',han:'妈'},
  o:{glyph:'o',motto:'嘴巴圆圆',cue:'公鸡喔喔叫',initial:'b',final:'o',tone:'ō',word:'bo',han:'波'},
  e:{glyph:'e',motto:'一只白鹅',cue:'白鹅的鹅',initial:'g',final:'e',tone:'ē',word:'ge',han:'鸽'},
  i:{glyph:'i',motto:'一件衣服',cue:'衣服的衣',initial:'j',final:'i',tone:'ī',word:'ji',han:'鸡'},
  u:{glyph:'u',motto:'一只乌鸦',cue:'乌鸦的乌',initial:'zh',final:'u',tone:'ū',word:'zhu',han:'猪'},
  v:{glyph:'ü',motto:'一条小鱼',cue:'小鱼的鱼',initial:'n',final:'v3',tone:'ǚ',word:'nv',han:'女'},
  ai:{glyph:'ɑi',motto:'挨在一起',initial:'p',final:'ai',word:'pai',han:'拍'}
}
// Each new initial pairs one picture cue with a separate two-part syllable.
const initials=[
  ['p','爬山坡','a','pa','趴'],
  ['m','摸一摸','a','ma','妈'],
  ['f','小斧头','a','fa','发'],
  ['d','打小鼓','a','da','搭'],
  ['t','跳一跳','i','ti','踢'],
  ['n','小泥人','v3','nv','女'],
  ['l','吹喇叭','a','la','拉'],
  ['g','白鸽飞','e','ge','鸽'],
  ['k','小蝌蚪','u','ku','哭'],
  ['h','喝一口','e','he','喝'],
  ['j','小公鸡','i','ji','鸡'],
  ['q','七个球','i','qi','七'],
  ['x','大西瓜','i','xi','西'],
  ['zh','小蜘蛛','u','zhu','猪'],
  ['ch','吃苹果','e','che','车'],
  ['r','日出啦','e4','re','热'],
  ['z','写汉字','u2','zu','足'],
  ['c','小刺猬','a','ca','擦'],
  ['s','吐细丝','a3','sa','撒'],
  ['y','穿衣服','a','ya','鸭'],
  ['w','小乌龟','a','wa','蛙']
]
const tones={i:'ī',u:'ū',e:'ē',v3:'ǚ',e4:'è',u2:'ú'}
for(const [id,motto,final,word,han] of initials){
  units[id]={glyph:id==='g'?'ɡ':id,motto,cue:motto,initial:id,final,tone:tones[final],word,han}
}
// üe has its own spelling as a final. After x the two dots are omitted.
const compounds=[
  ['ei','ei','小贝壳','b','ei','ēi','bei','杯'],
  ['ui','ui','向日葵','g','ui','uī','gui','龟'],
  ['ao','ɑo','桃子甜','m','ao',null,'mao','猫'],
  ['ou','ou','小海鸥','d','ou','ōu','dou','兜'],
  ['iu','iu','溜冰鞋','n','iu2','iú','niu','牛'],
  ['ie','ie','小蝴蝶','t','ie','iē','tie','贴'],
  ['ve','üe','月儿弯','x','ve','üē','xue','靴']
]
for(const [id,glyph,motto,initial,final,tone,word,han] of compounds){
  units[id]={glyph,motto,cue:motto,initial,final,tone,word,han}
}
// er forms a syllable by itself, with no initial or blending step.
const erTones=[
  {label:'ér',han:'儿',sound:'py_er',word:'child'},
  {label:'ěr',han:'耳',sound:'py_er3',word:'ear'},
  {label:'èr',han:'二',sound:'py_er4',word:'two'}
]
units.er={glyph:'er',motto:'小耳朵',cue:'小耳朵',word:'er',han:'耳'}
const reviewPages=[
  ['声母 · 上','b p m f d t n l g k h'],
  ['声母 · 下','j q x zh ch sh r z c s y w'],
  ['韵母 · 上','a o e i u v ai'],
  ['韵母 · 下','ei ui ao ou iu ie ve er']
].map(([title,row])=>({title,letters:row.split(' ')}))
const names={read:'读一读',write:'写一写',play:'玩一玩'}
const pages=Object.keys(names),ids=reviewPages.flatMap(p=>p.letters)
const byId=id=>document.getElementById(id)
const main=document.querySelector('main'),stage=byId('stage'),page=byId('page')
const storeKey='happy-island.pinyin-book.v1'
const valid=ids.flatMap(k=>pages.map(p=>k+'-'+p))
let persistent=true
function restore(){
  try{return JSON.parse(localStorage.getItem(storeKey))||{}}
  catch{persistent=false;return {}}
}
const hosted=!!document.querySelector('meta[name="island-home"]')&&/^https?:$/.test(location.protocol)
const start=restore()
const prefs={sound:start.sound!==false,motion:start.motion??!matchMedia('(prefers-reduced-motion: reduce)').matches,slow:start.slow===true}
if(hosted){
  // Never write to the lobby save. Respect muted audio and reduced motion on entry.
  try{
    const lobby=JSON.parse(localStorage.getItem('happy-island.lobby.v1'))||{}
    if(lobby.sound===false||lobby.voice===false)prefs.sound=false
    if(lobby.motion===false)prefs.motion=false
  }catch{}
}
const stars=new Set()
function merge(item){
  if(Array.isArray(item.stars))for(const k of item.stars)if(valid.includes(k))stars.add(k)
}
merge(start)
const completed=(id,mode)=>stars.has(id+'-'+mode)
const mastered=id=>pages.every(p=>completed(id,p))
function continueFrom(id){
  const i=ids.indexOf(id)
  return [...ids.slice(i),...ids.slice(0,i)].find(k=>!mastered(k))||id
}
// Keep the selected lesson for returning learners. The first unfinished
// card after a full 30-lesson save is automatically ei (see continueFrom).
const nine=['b','sh','a','o','e','i','u','v','ai']
const finishedNine=nine.includes(start.current)&&nine.every(mastered)&&stars.size===nine.length*pages.length
let current=finishedNine?'p':ids.includes(start.current)?start.current:'ei',mode='catalog',dispose,root,toastTimer
const voice=window.bookSpeaker(byId('voice'),prefs)
const star=(on,w=45)=>icon('goldStar',w,'-3 -3 66 66',on?'class="on" fill="url(#starColor)" stroke="#ec8e0c" stroke-width="2.8"':'fill="#e6dcca" stroke="#baaa8e" stroke-width="2.5"')
const picture=(id,type)=>'<i aria-hidden="true" class="spr free '+type+' '+(id==='b'?(type==='glyph'?'bigB':'bear'):'lessons for-'+id)+'"></i>'
function save(){
  try{
    merge(restore())
    localStorage.setItem(storeKey,JSON.stringify({...prefs,stars:[...stars],current}))
    persistent=true
  }catch{persistent=false}
}
function fit(){
  const zoom=Math.min(stage.clientWidth/1448,stage.clientHeight/1086)
  main.style.setProperty('--zoom',zoom)
}
fit()
window.addEventListener('resize',fit)
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage)
function notice(html){
  const t=byId('toast')
  t.hidden=false;t.innerHTML=html
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>t.hidden=true,1800)
}
function sync(){
  byId('count').textContent=stars.size
  byId('stars').setAttribute('aria-label','我的星星，已点亮 '+stars.size+' 颗，共 '+valid.length+' 颗')
  byId('sound').setAttribute('aria-pressed',prefs.sound)
  byId('sound').title=prefs.sound?'关闭声音':'打开声音'
  document.body.classList.toggle('still',!prefs.motion)
  const catalog=mode==='catalog'
  byId('back').classList.toggle('help',catalog&&!hosted)
  byId('back').setAttribute('aria-label',catalog?(hosted?'返回宝贝欢乐岛':'怎么玩'):'回到拼音目录')
  for(const btn of document.querySelectorAll('[data-tab]')){
    const k=btn.dataset.tab,lit=stars.has(current+'-'+k)
    btn.setAttribute('aria-pressed',mode===k)
    btn.setAttribute('aria-label',names[k]+(lit?'，已完成':''))
    btn.innerHTML=lit?'<span class="badge" aria-hidden="true">✓</span>':''
  }
  for(const btn of root.querySelectorAll('[data-unit]')){
    btn.querySelector('.rating').innerHTML=pages.map(k=>star(stars.has(btn.dataset.unit+'-'+k))).join('')
    btn.setAttribute('aria-label',units[btn.dataset.unit].glyph+'，已得 '+btn.querySelectorAll('.on').length+' 颗星')
  }
}
function award(){
  const key=current+'-'+mode
  if(stars.has(key))return
  stars.add(key);save();sync()
  const full=pages.every(p=>stars.has(current+'-'+p))
  notice(star(true,48)+(stars.size===valid.length?'三十八个拼音都学完啦！':full?units[current].glyph+' 的三颗星星都亮啦！':names[mode]+'，点亮一颗星！'))
}
function catalog(root){
  window.mountBookCatalog(root,{units,current,open:openPage,completed,star})
}
function openPage(next,id=current){
  if(next==='catalog')id=continueFrom(id)
  if(mode===next&&current===id&&root)return
  byId('toast').hidden=true
  dispose?.();dispose=null
  voice.stop()
  if(root)voice.pop()
  if(current!==id){current=id;save()}
  mode=next;main.dataset.mode=mode
  root=document.createElement('div');root.id=mode
  page.replaceChildren(root)
  if(mode==='catalog')catalog(root)
  else{
    const api={id,glyph:units[id].glyph,header,spark,icon,cloud,listen,award,
      pop:voice.pop,stop:voice.stop,sound:()=>prefs.sound,motion:()=>prefs.motion,
      speak:(key,onStart)=>overlay.hidden?voice.speak(key,onStart):Promise.resolve(false)}
    dispose=({read:readUnit,write:window.mountBookWrite,play:window.mountBookPlay})[mode](root,api)
    page.insertAdjacentHTML('beforeend',foot())
  }
  sync()
}

// A child can listen to the individual sound, the memory rhyme, each
// component of the syllable and the complete blend separately.
function readUnit(root,api){
  const {id,glyph}=api,{motto,initial,final,word,han,tone,cue}=units[id]
  const standalone=id==='er'
  const single=standalone?erTones[1].sound:'py_'+id
  const onset=initial==='g'?'ɡ':initial
  const apple=icon('apple',73,'0 0 73 77')
  const accent=final==='a3'?'accent third':'accent'
  const vowel=tone||'<span class="'+accent+'">'+(final==='u'?'u':'ɑ')+'</span>'+(final==='ai'?'i':final==='ao'?'o':'')
  const spelling=id==='ve'?'xuē':onset+vowel
  const reused={n:'v',g:'e',j:'i',zh:'u'}
  const art=id==='b'?'<div class="applegroup">'+apple.repeat(8)+'</div>':
    id==='m'?picture('a','example'):
    cue?'<i class="toy example for-'+(reused[id]||id)+'" aria-hidden="true"></i>':picture(id,'example')
  const tian=id==='b'?'<svg width="118" viewBox="0 0 120 120"><path d="M41 36Q33 80 11 99 M66 20Q78 81 108 99" fill="none" stroke="#163960" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg>':'<strong>'+han+'</strong>'
  root.innerHTML=`
  <section class="sheet learn">
    ${header('跟我读')}
    ${cue?window.lessonArt(id,glyph,cue,spark):`<button class="hero ${id==='b'?'':'illustrated'}" aria-label="听 ${glyph} 的发音">
      <span class="halo" style="inset:0 -30px -10px -20px"></span>
      <span class="shade" style="width:216px;top:256px;left:35px"></span>
      <span class="shade" style="width:329px;top:281px;left:244px"></span>
      ${picture(id,'glyph')}${picture(id,'character')}
      ${spark(24,169,28)}${spark(43,145,13)}${spark(228,251,22)}${spark(523,46,21)}
      <svg class="soundwaves" style="left:169px;top:45px" width="50" viewBox="0 0 50 52" stroke="#ffa900" stroke-width="8" fill="none" stroke-linecap="round"><path d="M6 16Q17 27 6 38M24 5Q45 26 24 47"/></svg>
    </button>`}
    <button class="teach place">${motto}，<span class="syll">${[glyph,glyph,glyph].join(' ')}</span></button>
    ${listen('听一听')}
  </section>
  <section class="sheet right together for-${id}">
    ${header(standalone?'读声调':'拼一拼')}
    ${standalone?`<div class="spell place tones" aria-label="er 单独成音节">
       ${erTones.map((t,i)=>'<button class="gem '+['redgem','','leaf'][i]+'">'+t.label+'</button>').join('')}
    </div>`:`<div class="spell place ${glyph.length>1||initial.length>1?'wide':''}">
      <button class="gem redgem">${onset}</button>
      <div class="operator">+</div>
      <button class="gem">${vowel}</button>
      <svg width="49" viewBox="0 0 54 45"><path d="M6 23H46M31 7L47 23L31 39" fill="none" stroke="#708291" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <button class="gem leaf answer">${spelling}</button>
    </div>`}
    ${id==='ve'?'<div class="spelling-tip place">ü 遇到 x，去掉两点</div>':''}
    <button class="visual-word ${id==='b'?'':'withToy'}" aria-label="${han}">${art}<span class="tian">${tian}</span></button>
    ${listen(standalone?'听声调':'听拼读','spellListen')}
  </section>`
  const left=root.querySelector('.learn .cta'),right=root.querySelector('.spellListen')
  const hero=root.querySelector('.hero'),gems=[...root.querySelectorAll('.gem')]
  left.id='listen';right.id='join'
  const example=root.querySelector('.cue')
  const timers=[]
  let ticket=0
  function clear(){
    ticket++
    while(timers.length)clearTimeout(timers.pop())
    for(const el of root.querySelectorAll('.lit,.speaking,.reading'))el.classList.remove('lit','speaking','reading')
  }
  const visual=root.querySelector('.visual-word')
  let selectedTone=1
  function selectTone(i){
    selectedTone=i
    const {han,word}=erTones[i]
    const art=word==='two'?'<span class="two-ducks example" aria-hidden="true"><i class="toy example for-y"></i><i class="toy example for-y"></i></span>':
      '<i class="toy example for-'+(word==='child'?'v':'er')+'" aria-hidden="true"></i>'
    visual.setAttribute('aria-label',han)
    visual.innerHTML=art+'<span class="tian"><strong>'+han+'</strong></span>'
    gems.forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
  }
  if(standalone)selectTone(selectedTone)
  function light(i){
    if(standalone&&selectedTone!==i)selectTone(i)
    gems.forEach((el,n)=>el.classList.toggle('lit',n===i))
  }
  const keys=standalone?erTones.map(t=>t.sound):['py_'+initial,'py_'+final,'train_'+word]
  const mark=btn=>{
    btn.classList.add('readDone')
    if(left.classList.contains('readDone')&&right.classList.contains('readDone'))api.award()
  }
  async function play(key,btn,index){
    clear()
    const turn=ticket
    if(btn)btn.classList.add('reading')
    if(btn===left)hero.classList.add('speaking')
    if(index!==undefined)light(index)
    function startBlend(){
      if(ticket!==turn||btn!==right)return
      light(0)
      // The C voice tracks have onsets at 90, 720 and 1500 ms.
      // Light up each block just before the corresponding sound.
      const rate=prefs.slow ? 0.85 : 1
      for(const [i,ms] of [650,1430].entries()){
        timers.push(setTimeout(()=>light(i+1),ms/rate))
      }
    }
    if(!api.sound()){
      startBlend()
      if(btn)mark(btn)
      if(btn!==right)notice('声音已关，点右上角的小喇叭可以打开')
      timers.push(setTimeout(clear,btn===right?3100:700))
      return
    }
    const complete=await api.speak(key,startBlend)
    if(ticket!==turn)return
    clear()
    if(!overlay.hidden||document.hidden||!prefs.sound)return
    if(btn)mark(btn)
    if(btn===left&&!right.classList.contains('readDone'))right.classList.add('nudge')
    if(!complete)notice('声音没播出来，可以先看图练习')
  }
  // The bunny's ears illustrate ěr. Restore the matching picture after
  // a child has tried ér or èr on the other page.
  function fromLeft(key,btn){
    if(standalone&&selectedTone!==1)selectTone(1)
    play(key,btn)
  }
  hero.onclick=()=>fromLeft(single,left)
  if(example)example.onclick=()=>fromLeft('cue_'+id,null)
  root.querySelector('.teach').onclick=left.onclick=()=>fromLeft('verse_'+id,left)
  right.onclick=()=>{right.classList.remove('nudge');play('join_'+word,right)}
  gems.forEach((el,i)=>el.onclick=()=>play(keys[i],null,i))
  visual.onclick=()=>standalone?play('word_'+erTones[selectedTone].word,null,selectedTone):play('word_'+word,null,2)
  root.addEventListener('pausebook',clear)
  root.addEventListener('soundchange',clear)
  if(api.sound())play(single,null)
  return ()=>{clear();root.removeEventListener('soundchange',clear);root.removeEventListener('pausebook',clear)}
}

const overlay=byId('overlay'),panel=byId('panel')
let focusBefore
function pauseBook(){
  root.dispatchEvent(new Event('pausebook'))
  voice.stop()
}
function resumeBook(){
  if(overlay.hidden&&!document.hidden)root.dispatchEvent(new Event('resumebook'))
}
function closePanel(resume=true){
  overlay.hidden=true
  page.inert=false
  focusBefore?.focus({preventScroll:true})
  if(resume)resumeBook()
}
function option(k,text){
  const on=prefs[k]
  return '<button class="option" data-option="'+k+'" aria-pressed="'+on+'">'+text+'<span>'+(on?'开':'关')+'</span></button>'
}
function toggle(k){
  prefs[k]=!prefs[k]
  if(k!=='motion')voice.stop()
  save();sync()
  if(k==='sound'||k==='motion')root.dispatchEvent(new Event(k+'change'))
  if(prefs.sound)voice.pop()
}
function panelView(type,reviewIndex=reviewPages.findIndex(group=>group.letters.includes(current))){
  if(overlay.hidden){
    focusBefore=document.activeElement
    pauseBook()
    page.inert=true
    overlay.hidden=false
  }
  panel.classList.toggle('progress-panel',type==='stars')
  const title={help:'一起学拼音',settings:'魔法书设置',stars:'我的星星'}[type]
  let html
  if(type==='settings'){
    html=option('sound','声音')+option('slow','慢速跟读')+option('motion','小岛动画')+
      (hosted?'<button id="bookHelp" class="option">怎么玩<span>？</span></button>':'')+
      '<p>魔法拼音书 · 6.6.4.4 · C 音色<br>'+(persistent?'星星保存在当前浏览器中':'本次关闭后，星星可能无法保留')+'</p>'
  }else if(type==='stars'){
    const group=reviewPages[reviewIndex]
    const pager=(id,label,arrow)=>'<button id="'+id+'" aria-label="'+label+'">'+arrow+'</button>'
    html='<div class="review-turn">'+pager('reviewPrev','上一页','‹')+
      '<span aria-live="polite">'+group.title+'　'+(reviewIndex+1)+' / '+reviewPages.length+'</span>'+
      pager('reviewNext','下一页','›')+'</div><div class="review-list">'+
      group.letters.map(id=>'<button class="summary" data-review="'+id+'" aria-label="复习 '+units[id].glyph+'"><b>'+units[id].glyph+'</b>'+
        pages.map(p=>'<span>'+star(completed(id,p))+names[p][0]+'</span>').join('')+'</button>').join('')+
      '</div><p>已经点亮 '+stars.size+' / '+valid.length+' 颗，点拼音可以复习。</p>'
  }else{
    html='<p>选一张彩色卡片开始学习。带小锁的拼音还在准备中。</p><p>读一读　点“听一听”和“听拼读”，跟着念。er 单独读，点“听声调”分清儿、耳、二。</p><p>写一写　从绿点出发，跟着箭头写。<br>玩一玩　听声音，找出三只气球。</p><button class="cta sky" id="gotIt">知道啦</button>'
  }
  panel.innerHTML='<button class="close" aria-label="关闭">×</button><h2 id="modalTitle">'+title+'</h2>'+html
  panel.querySelector('.close').onclick=closePanel
  if(byId('bookHelp'))byId('bookHelp').onclick=()=>panelView('help')
  if(byId('gotIt'))byId('gotIt').onclick=closePanel
  for(const btn of panel.querySelectorAll('[data-option]'))btn.onclick=()=>{
    toggle(btn.dataset.option);panelView(type)
    panel.querySelector('[data-option="'+btn.dataset.option+'"]').focus({preventScroll:true})
  }
  if(type==='stars'){
    function flip(delta){
      const pageCount=reviewPages.length
      panelView('stars',(reviewIndex+delta+pageCount)%pageCount)
      byId(delta<0?'reviewPrev':'reviewNext').focus({preventScroll:true})
    }
    byId('reviewPrev').onclick=()=>flip(-1)
    byId('reviewNext').onclick=()=>flip(1)
  }
  for(const btn of panel.querySelectorAll('[data-review]'))btn.onclick=()=>{closePanel(false);openPage('read',btn.dataset.review)}
  panel.querySelector('.close').focus({preventScroll:true})
}
byId('settings').onclick=()=>panelView('settings')
byId('stars').onclick=()=>panelView('stars')
byId('sound').onclick=()=>toggle('sound')
byId('back').onclick=()=>{
  if(mode!=='catalog')return openPage('catalog')
  if(!hosted)return panelView('help')
  pauseBook()
  location.assign(new URL('../',location.href))
}
overlay.onclick=e=>{if(e.target===overlay)closePanel()}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>openPage(b.dataset.tab)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!overlay.hidden)closePanel()
    else if(mode!=='catalog')openPage('catalog')
  }
  if(e.key==='Tab'&&!overlay.hidden){
    const buttons=[...panel.querySelectorAll('button:not(:disabled)')]
    const first=buttons[0],last=buttons.at(-1)
    if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
    if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
  }
})
document.addEventListener('visibilitychange',()=>document.hidden?pauseBook():resumeBook())
window.addEventListener('pagehide',voice.stop)
window.addEventListener('storage',e=>{if(e.key===storeKey){merge(restore());sync()}})
openPage('catalog')
