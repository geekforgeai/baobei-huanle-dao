'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const places = [
    {name:'森林乐园',color:'#368653',pale:'#d6f8c5',games:[0,1],box:[69,207,426,375],sign:[184,502,254,78]},
    {name:'智慧城堡',color:'#346eb8',pale:'#d7eeff',games:[2,3,4],box:[524,266,404,317],sign:[598,502,261,77]},
    {name:'欢乐游乐场',color:'#ca5034',pale:'#ffe6c4',games:[5,6,7],box:[994,227,413,355],sign:[1039,501,298,79]},
    {name:'创意小屋',color:'#b94662',pale:'#ffe1df',games:[8,9],box:[161,582,333,319],sign:[191,804,274,85]},
    {name:'亲子广场',color:'#7851b4',pale:'#f4e4ff',games:[10,11],box:[953,582,374,319],sign:[987,804,278,85]}
  ]
  const magicBook={name:'拼音乐园',box:[524,586,404,315],sign:[584,805,280,84]}
  const cards = [
    ['动物翻翻乐','轮流翻开两张牌，帮一样的小动物找到朋友。','你学猫叫，我学狗叫。交换一下，还记得对方的声音吗？'],
    ['火眼金睛','仔细看两幅图，找找哪里不一样。','闭上眼睛，让家人悄悄挪动一件玩具。睁眼找找，什么变了？'],
    ['水果小超市','听一听要买几个水果，把它们放进篮子里。','你当小店长，我来买两个苹果。用两根小手指来交货吧！'],
    ['快乐拼图','先找四个角，再把小拼块送回家。','看看周围，有什么东西是方的？再找一个圆的吧！'],
    ['小兔走迷宫','用小手指带路，帮兔子找到胡萝卜。','家人把两只手当作山洞，让两根小手指扮成小兔子，钻过去吧！'],
    ['打地鼠','小地鼠探出头时，轻轻点一下它。','大人伸出一根手指扮地鼠，小朋友轻轻碰一下。接着交换！'],
    ['小小赛车手','左右换车道接星星。每个难度都藏着一辆新车！','握紧想象中的方向盘。家人说向左或向右，一起转弯吧！'],
    ['积木大挑战','把大积木放在下面，对准金框，稳稳地往上搭。','两个人轮流把手掌叠起来，看看能搭几层小楼！'],
    ['神奇画板','涂颜色、盖印章，画好后点「完成」放进画册。','你在空中画个圆，请家人接着画，把它变成一张笑脸。'],
    ['音乐模仿秀','听一听，跟着亮起的小鼓敲。也能请大人出题！','你拍两下手、摸一下头，看看家人能不能跟上！'],
    ['你演我猜','一个人悄悄看图做动作，另一个人猜动物。','小朋友把手放在头上当长耳朵，蹦两下。请家人猜一猜！'],
    ['亲子大比拼','一人一边，各自找出中间的小动物。两人都找到就过关！','一起来找家里红色的东西。数到三，同时指给对方看吧！'],
    ['拼音气球','听小岛姐姐读，点对应的气球。想再听一遍，就点小兔子。',''],
    ['声母找朋友','看小动物举着的字母，找到一样的方块。点一下或拖过去，就能连成一对。',''],
    ['拼音小火车','听小熊报站，看看缺了哪个字母。点一下，或拖进空车厢，再跟着读一遍。',''],
    ['声调滑滑梯','听小岛姐姐读，帮小鸡找到声调一样的滑梯。点上面的小喇叭可以再听。',''],
    ['看图选拼音','看看图里画的是什么，选出它的拼音。点小喇叭可以再听一次。',''],
    ['拼音描描乐','用手指从绿点开始，跟着箭头描。写到一半松开手，也可以从绿点接着写。','']
  ]
  const paths = {
    back:'<path d="m13 6-6 6 6 6M7 12h13"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    audio:'<path fill="currentColor" stroke-width="1.4" d="M3 9v6h4l5 4V5L7 9Z"/><path stroke-width="2" d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
    mute:'<path fill="currentColor" stroke-width="1.4" d="M3 9v6h4l5 4V5L7 9Z"/><path d="m16 10 5 5m0-5-5 5"/>',
    star:'<path d="M10.7 3q1.3-2.8 2.6 0l2.3 4.8 5.2.7q3 .3.8 2.5l-3.8 3.7.9 5.1q.5 3-2.1 1.6L12 19l-4.6 2.4q-2.6 1.4-2.1-1.6l.9-5.1L2.4 11Q.2 8.8 3.2 8.5l5.2-.7Z" stroke-width="1.6"/>',
    gear:'<path stroke-width="4.2" d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/><circle cx="12" cy="12" r="6.2" stroke-width="4.2"/>',
    heart:'<path d="M12 21C9 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 11-10 13Z" stroke-width="2.2"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    play:'<path fill="currentColor" stroke-width="2" d="M7 4q-1 0-1 2v12q0 3 3 1.5L19 13q1.5-1 0-2L9 4.5Z"/>',
    again:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    bulb:'<path d="M8.5 16C8.5 13 5 13 5 8a7 7 0 0 1 14 0c0 5-3.5 5-3.5 8Z" fill="#ffdd52" stroke-width="2.2"/><path d="M10 20h4m-3 2h2" stroke-width="2"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>'
  }
  function icon(name){
    return '<svg class="icon '+name+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>'
  }
  const popup=$('popup'), sheet=$('sheet'), sounds=$('sound'), heading=$('heading')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const key='happy-island.lobby.v1'
  let saved={}, persistent=true
  try { saved=JSON.parse(localStorage.getItem(key)) || {} } catch { persistent=false }
  let explicitMotion=typeof saved.motion==='boolean'
  const prefs={sound:saved.sound!==false,voice:saved.voice!==false,motion:explicitMotion?saved.motion:!reduced.matches}
  // Progress is additive. Merge other windows before saving a new discovery.
  const collected=new Set(),badges=new Set()
  function mergeProgress(data){
    if(Array.isArray(data?.cards))for(const i of data.cards)if(Number.isInteger(i)&&cards[i])collected.add(i)
    if(Array.isArray(data?.badges))for(const b of data.badges){
      if(typeof b==='string'&&/^(?:0|[1-9]\d*)-[012]$/.test(b)&&parseInt(b,10)<cards.length){
        badges.add(b)
        collected.add(parseInt(b,10))
      }
    }
  }
  mergeProgress(saved)
  const extras=window.setupIslandExtensions(prefs,()=>{persistent=false})
  const selected=Object.create(null)
  const allCards=()=>cards.map((_,i)=>i).concat(extras.ids())
  const discovered=id=>typeof id==='number'?collected.has(id):extras.cards.has(id)
  const passed=(id,level)=>typeof id==='number'?badges.has(id+'-'+level):extras.passed(id,level)
  const cardId=s=>/^\d+$/.test(s)?Number(s):s
  const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  // The device keeps references to games, never copies of remote content.
  // Retain IDs from unavailable catalogues so a returning game keeps its heart.
  const libraryKey='happy-island.library.v1'
  const validId=id=>Number.isInteger(id)&&id>=0&&id<cards.length||typeof id==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(id)
  const ids=list=>Array.isArray(list)?[...new Set(list.filter(validId))]:[]
  function readLibrary(){
    try{
      const state=JSON.parse(localStorage.getItem(libraryKey)||'{}')
      return {favorites:ids(state?.favorites),recent:ids(state?.recent).slice(0,6)}
    }catch{return {favorites:[],recent:[]}}
  }
  let library=readLibrary()
  function saveLibrary(){
    try{localStorage.setItem(libraryKey,JSON.stringify(library))}
    catch{note('这次先帮你记着，关掉网页后可能会忘记哦。')}
  }
  function started(id){
    if(library.recent[0]===id)return
    library.recent=[id,...library.recent.filter(i=>i!==id)].slice(0,6)
    saveLibrary()
  }
  const newIds=()=>extras.ids().filter(id=>!discovered(id))
  function showGift(){
    const count=newIds().length
    $('newGames').hidden=count===0
    $('newGames').setAttribute('aria-label','新游戏，'+count+'款')
    $('newCount').textContent=count
    $('newCount').toggleAttribute('data-wide',count>9)
  }
  function updateHeart(id){
    const button=$('favoriteToggle'),on=library.favorites.includes(id)
    button.setAttribute('aria-pressed',String(on))
    button.innerHTML=icon('heart')+(on?'已收藏':'收藏')
  }
  const shelves={
    favorites:['我的收藏','#b4345d','#ffe0ea','heart','在游戏卡片上点一下爱心，就能在这里找到它。'],
    recent:['最近玩过','#087d83','#cef5f0','clock','去小岛玩一局吧！玩过的游戏会出现在这里。'],
    newGames:['新游戏','#ac4e13','#ffeab1','star','新游戏都找到啦！下次可以去乐园里找它们。']
  }
  function shelf(type){
    const [,color,pale,mark,empty]=shelves[type]
    const list=type==='newGames'?newIds():library[type].filter(id=>typeof id==='number'||extras.entries.has(id))
    const message=type!=='newGames'&&library[type].length?'有些游戏暂时打不开，等连上游戏库再来看看吧！':empty
    const html=list.length?'<div class="shelf">'+cardGrid(list,list.length>6)+'</div>':
      '<div class="empty-shelf">'+icon(mark)+'<p>'+message+'</p><button id="visitIsland" class="lozenge go">去小岛逛逛</button></div>'
    return {title:shelves[type][0],color,pale,html}
  }
  function stats(){
    const {found,won}=extras.counts()
    const total=cards.length+extras.entries.size
    return {found:collected.size+found,won:badges.size+won,total}
  }
  let pinyin
  function save(){
    try{
      const previous=localStorage.getItem(key)
      if(previous)try{mergeProgress(JSON.parse(previous))}catch{ /* Repair invalid saved JSON on the next write. */ }
      localStorage.setItem(key, JSON.stringify({...prefs,motion:explicitMotion?prefs.motion:undefined,cards:[...collected],badges:[...badges]}))
      persistent=true
    }catch {persistent=false}
  }
  // Play one local recording at a time. A newer click invalidates pending decodes.
  let context,liveScene=()=>{},messageTimer,active,request=0
  const player=$('islandVoice')
  let externalClip=null
  const decoded=new Map()
  function quiet(){
    stopDrums()
    ++request
    if(active){active.onended=null;active.stop();active.disconnect();active=null}
    player.pause()
    if(externalClip){URL.revokeObjectURL(externalClip);externalClip=null}
    delete player.dataset.playing
  }
  function speak(key,manual=false){
    quiet()
    if(!prefs.sound || !prefs.voice || document.hidden)return
    const clip=window.islandClips?.[key], ticket=request
    const failure=()=>{if(ticket===request&&manual)note('这次没能播放，请再点一次。')}
    if(key instanceof URL){
      extras.voice(key).then(blob=>{
        if(ticket!==request)return
        externalClip=URL.createObjectURL(blob)
        player.src=externalClip
        return player.play().then(()=>{if(ticket===request)player.dataset.playing='extended'})
      }).catch(failure)
      return
    }
    if(!clip)return failure()
    const fallback=()=>{
      if(ticket!==request)return
      player.src='data:audio/mpeg;base64,'+clip
      player.play().then(()=>{if(ticket===request)player.dataset.playing=key}).catch(failure)
    }
    try{
      const AC=window.AudioContext||window.webkitAudioContext
      if(!AC)return fallback()
      context ||= new AC()
      const ctx=context
      const running=ctx.state==='running'?Promise.resolve():ctx.resume()
      if(!decoded.has(key)){
        const data=Uint8Array.from(atob(clip),char=>char.charCodeAt(0))
        decoded.set(key,new Promise((resolve,reject)=>ctx.decodeAudioData(data.buffer,resolve,reject)))
        if(decoded.size>10)decoded.delete(decoded.keys().next().value)
      }
      Promise.all([running,decoded.get(key)]).then(([,buffer])=>{
        if(ticket!==request)return
        const source=ctx.createBufferSource()
        source.buffer=buffer
        source.connect(ctx.destination)
        source.onended=()=>{
          source.disconnect()
          if(active===source){active=null;delete player.dataset.playing}
        }
        source.start()
        active=source
        player.dataset.playing=key
      }).catch(fallback)
    }catch{fallback()}
  }
  player.onended=()=>{if(!active)delete player.dataset.playing}
  // One short, non-musical bubble pop for each intentional tap.
  function pop(big=false){
    if(!prefs.sound || !window.AudioContext)return
    try{
      context ||= new AudioContext()
      if(context.state==='suspended') context.resume().catch(()=>{})
      const t=context.currentTime,osc=context.createOscillator(),gain=context.createGain()
      osc.frequency.setValueAtTime(big?370:230,t)
      osc.frequency.exponentialRampToValueAtTime(big?1040:640,t+.075)
      gain.gain.setValueAtTime(.0001,t)
      gain.gain.exponentialRampToValueAtTime(.065,t+.014)
      gain.gain.exponentialRampToValueAtTime(.0001,t+.105)
      osc.connect(gain).connect(context.destination);osc.start(t);osc.stop(t+.11)
    } catch { /* Sound is optional on restricted browsers. */ }
  }
  // A single drum hit per tap or cue, sharing the same context as the voice.
  const hits=new Set()
  function stopDrums(){
    for(const output of hits)output.disconnect()
    hits.clear()
  }
  function sfx(key){
    const pitch={low:118,mid:190,high:295}[key]
    if(!pitch||!prefs.sound||document.hidden)return
    try{
      const AC=window.AudioContext||window.webkitAudioContext
      if(!AC)return
      const ctx=context ||= new AC()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      const t=ctx.currentTime, decay=key==='low' ? .32:.23
      const body=ctx.createOscillator(),out=ctx.createGain()
      body.frequency.setValueAtTime(pitch*1.68,t)
      body.frequency.exponentialRampToValueAtTime(pitch,t+.042)
      body.frequency.exponentialRampToValueAtTime(pitch*.91,t+decay)
      out.gain.setValueAtTime(0,t)
      out.gain.linearRampToValueAtTime(.29,t+.004)
      out.gain.exponentialRampToValueAtTime(.0001,t+decay)
      body.connect(out).connect(ctx.destination)
      // A brief noise burst gives each strike a soft woody attack.
      const tap=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      tap.buffer=ctx.createBuffer(1,Math.ceil(.035*ctx.sampleRate),ctx.sampleRate)
      const samples=tap.buffer.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(1-i/samples.length)**2
      filter.type='bandpass'
      filter.frequency.value=pitch*8
      tap.connect(filter).connect(out)
      hits.add(out)
      body.onended=()=>{out.disconnect();hits.delete(out)}
      body.start(t);tap.start(t);body.stop(t+decay+.01)
    }catch{ /* The drum lights remain playable without Web Audio. */ }
  }
  function note(message){
    const el=$('notice')
    el.textContent=message
    if($('play').open)$('play').append(el)
    else if(popup.open)popup.append(el)
    else document.body.append(el)
    el.classList.add('show')
    clearTimeout(messageTimer);messageTimer=setTimeout(()=>el.classList.remove('show'),2300)
  }
  function sync(){
    const {found,won,total}=stats()
    $('count').textContent=found
    $('count').toggleAttribute('data-wide',found>9)
    showGift()
    $('stars').setAttribute('aria-label','我的星星，探索'+found+'颗，共'+total+'颗，通关'+won+'颗，共'+total*3+'颗')
    sounds.setAttribute('aria-pressed',String(prefs.sound))
    sounds.querySelector('.mute')?.remove()
    if(!prefs.sound)sounds.insertAdjacentHTML('beforeend',icon('mute'))
    sounds.title=prefs.sound?'关闭声音':'打开声音'
    $('quick').querySelectorAll('[data-card]').forEach(el=>el.classList.toggle('found',discovered(cardId(el.dataset.card))))
    document.body.classList.toggle('still',!prefs.motion)
    pinyin?.sync()
    liveScene(prefs.motion,popup.open||document.hidden||!$('pinyinHub').hidden)
  }
  function mute(){
    prefs.sound=!prefs.sound;save();sync()
    if(prefs.sound){pop();speak('sound')}else quiet()
  }
  // Crop the 4 × 3 illustration sheet at its actual padding, keeping each toy whole.
  const extents=[[0,360,716,1086,1448],[0,362,721,1085,1448],[0,356,702,1058,1448]]
  function paintToys(root){
    const img=$('toys')
    if(!img.naturalWidth)return
    root.querySelectorAll('canvas[data-art]').forEach(el=>{
      const i=+el.dataset.art
      if(i>=12){pinyin.paint(el,i);return}
      const row=Math.floor(i/4), col=i%4, edges=extents[row]
      const w=edges[col+1]-edges[col],scale=el.width/Math.max(362,w),c=el.getContext('2d')
      c.fillStyle='white';c.fillRect(0,0,el.width,el.height)
      c.drawImage(img,edges[col],row*362,w,362,(el.width-w*scale)/2,(el.height-362*scale)/2,w*scale,362*scale)
    })
  }
  $('toys').onload=()=>paintToys(document)
  function toy(i){
    const item=extras.entries.get(i)
    if(item){
      return '<i class="toy extra-cover" aria-hidden="true"'+(item.cover?' data-cover="'+i+'"':'')+'><svg class="gift"><use href="#extraGift"/></svg></i>'
    }
    return '<canvas class="toy" width="360" height="360" data-art="'+i+'" aria-hidden="true"></canvas>'
  }
  function starStrip(id){
    const stars=[0,1,2].map(level=>icon('star').replace('icon star',passed(id,level)?'icon bead lit':'icon bead'))
    return '<i class="level-stars" aria-hidden="true">'+stars.join('')+'</i>'
  }
  function cardGrid(list,compact=false,album=false){
    const tiles=list.map(i=>{
      const found=discovered(i)
      const name=escapeText(extras.entries.get(i)?.name||cards[i][0])
      const tiers=['简单','普通','挑战'].filter((_,level)=>passed(i,level))
      const detail=album?(found?'，已探索':'，未探索')+(tiers.length?'，'+tiers.join('、')+'已通关':'，待挑战'):''
      const mark=album?starStrip(i):window.islandGames[i]?'<i class="ready-game" aria-label="可以玩">'+icon('play')+'</i>':''
      return '<button data-card="'+i+'" class="card '+(found?'found':'')+'" aria-label="'+name+detail+'">'+
        toy(i)+'<span>'+name+'</span>'+icon('star')+mark+'</button>'
    })
    return '<div class="deck '+(compact?'small':'')+'" style="--cols:'+(list.length===4?4:Math.min(3,list.length))+'">'+tiles.join('')+'</div>'
  }
  const games=window.setupGames({icon,prefs,speak,quiet,pop,sfx,mute,home,passed,started,
    extraVoice:id=>extras.entries.get(id)?.winVoice,
    completed(id,level){
      if(extras.entries.has(id)){extras.record(id,level);return}
      badges.add(id+'-'+level)
      save()
    },
    returnToCard(id,level){
      selected[id]=level
      show({type:'card',id},false)
      $('startGame').focus({preventScroll:true})
    }
  })
  let current=null, trail=[], restore=null
  function show(page,remember=true,returnTo=null){
    quiet();$('notice').classList.remove('show')
    if(!popup.open){
      restore=document.activeElement;trail=[]
      popup.showModal()
    }else if(remember&&current)trail.push({...current,focus:document.activeElement?.dataset.card})
    current=page
    const {type,id}=page,item=extras.entries.get(id)
    const area=(item?places[extras.areas.indexOf(item.area)]:places.find(z=>z.games.includes(id)))||{color:'#157ba4',pale:'#d4f8ff'}
    let title,html,words,color='#216ba8',pale='#d9f5ff'
    let earned=false
    if(shelves[type]){
      ;({title,color,pale,html}=shelf(type))
    }else if(type==='area'){
      const z=places[id]||{name:'更多拼音游戏',color:'#157ba4',pale:'#d4f8ff',games:[]}
      title=z.name;words=places[id]?'land'+id:null
      color=z.color;pale=z.pale
      const ids=z.games.concat(extras.ids(extras.areas[id]))
      html='<p class="hint">点带绿色箭头的卡片，开始游戏吧！</p>'+cardGrid(ids)
    }else if(type==='card'){
      const [name,rule,together]=item?[item.name,escapeText(item.rule),'']:cards[id]
      color=area.color;pale=area.pale
      title=name;words=item?item.voice:'card'+id
      earned=!discovered(id)
      if(earned){
        if(item)extras.record(id)
        else{collected.add(id);save()}
      }
      const read=words&&prefs.voice&&prefs.sound?'<button class="read" id="repeat">'+icon('audio')+'听一听</button>':''
      const play=!!window.islandGames[id]
      html='<div class="story'+(play?' playable':'')+'"><div class="picture">'+toy(id)+'<div class="picture-info"><div class="award">'+icon('star')+(earned?'发现新星星！':'已经点亮')+'</div><button id="favoriteToggle"></button></div></div>'+
        '<div class="instructions">'+(play?'<p>'+rule+'</p>'+games.picker(id,selected[id]||0,read):
          '<b>玩法预告</b><p>'+rule+'</p><b>现在一起玩</b><p>'+together+'</p>'+read)+'</div></div>'
    }else if(type==='book'){
      title='我的星星';color='#9a5019';pale='#fff0ad'
      words='stars'
      const {found,won,total}=stats()
      html='<div class="book-stats">'+
        '<span>'+icon('star')+'探索 <b>'+found+' / '+total+'</b></span>'+
        '<span>'+icon('star').replace('icon star','icon bead lit')+'通关 <b>'+won+' / '+total*3+'</b></span></div>'+
        cardGrid(allCards(),true,true)
    }else{
      title='小岛设置'
      const toggles=[['sound','声音'],['voice','中文讲解'],['motion','小岛动画']]
      html='<div class="switches">'+toggles.map(([k,label])=>'<button role="switch" data-pref="'+k+'" aria-checked="'+prefs[k]+'" '+(k==='voice'&&!prefs.sound?'disabled':'')+'>'+label+'<i></i></button>').join('')+
        (document.fullscreenEnabled?'<button id="wide">'+(document.fullscreenElement?'退出全屏':'全屏显示')+icon('expand')+'</button>':'')+
        '</div><div id="backup"></div><p class="local">小岛姐姐 · 离线中文配音<br>'+(persistent?'星星保存在当前浏览器中':'当前只能在本次打开期间保存星星')+'</p>'
    }
    popup.dataset.page=type
    popup.style.setProperty('--ink',color);popup.style.setProperty('--pale',pale)
    heading.textContent=title
    $('back').style.visibility=trail.length?'visible':'hidden'
    extras.clear(sheet)
    sheet.innerHTML=html
    if(type==='prefs')window.mountIslandBackup($('backup'))
    if($('visitIsland'))$('visitIsland').onclick=()=>home(true)
    if($('favoriteToggle')){
      updateHeart(id)
      $('favoriteToggle').onclick=()=>{
        const list=library.favorites
        library.favorites=list.includes(id)?list.filter(i=>i!==id):[id,...list]
        updateHeart(id)
        saveLibrary()
      }
    }
    paintToys(sheet);extras.paint(sheet);sync()
    popup.scrollTop=0
    const focus=returnTo!=null?sheet.querySelector('[data-card="'+returnTo+'"]'):null
    ;(focus||heading).focus({preventScroll:true})
    if($('repeat'))$('repeat').onclick=()=>speak(words,true)
    if($('startGame')){
      sheet.querySelectorAll('[data-level]').forEach(btn=>btn.onclick=()=>{
        selected[id]=Number(btn.dataset.level)
        sheet.querySelectorAll('[data-level]').forEach(option=>option.setAttribute('aria-pressed',String(btn===option)))
        speak('level'+selected[id])
      })
      $('startGame').onclick=()=>games.launch(id,selected[id]||0,title)
    }
    if($('wide'))$('wide').onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      }catch{note('这个浏览器暂时无法全屏')}
    }
    if(words)speak(words)
    if(earned&&prefs.motion){
      const el=sheet.querySelector('.award')
      el.classList.add('won')
    }
  }
  document.addEventListener('fullscreenchange',()=>{
    if($('wide'))$('wide').innerHTML=(document.fullscreenElement?'退出全屏':'全屏显示')+icon('expand')
  })
  function home(toIsland=false){
    quiet();current=null;trail=[];popup.close()
    if(toIsland===true&&!$('pinyinHub').hidden)return pinyin.exit()
    sync();restore?.focus({preventScroll:true})
  }
  function back(){
    if(!trail.length)return home()
    const page=trail.pop();show(page,false,page.focus)
  }
  $('close').innerHTML=icon('close');$('back').innerHTML=icon('back')
  $('close').onclick=home;$('back').onclick=back
  popup.oncancel=e=>{e.preventDefault();back()}
  popup.addEventListener('click',e=>{
    if(e.target===popup){
      const r=popup.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)home()
    }
    const btn=e.target.closest('[data-pref]')
    if(!btn)return
    const k=btn.dataset.pref
    if(k==='motion')explicitMotion=true
    prefs[k]=!prefs[k];save()
    show({type:'prefs'},false)
    sheet.querySelector('[data-pref="'+k+'"]').focus({preventScroll:true})
    if(k==='sound'&&prefs.sound){pop();speak('sound')}
    if(k==='voice'&&prefs.voice)speak('welcome',true)
  })
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn||btn.disabled||btn.closest('#play'))return
    if(btn.dataset.card!==undefined){
      const id=cardId(btn.dataset.card)
      pop(!discovered(id));show({type:'card',id})
    }else if(btn!==sounds&&!btn.closest('#pinyinHub')&&btn.dataset.pref!=='sound')pop()
  })
  // The illustration includes the green arrows. Each picture and sign share a touch target.
  const art=$('life')
  function addDoor(place,id){
    const button=document.createElement('button'), glow=document.createElement('span')
    const [x,y,w,h]=place.box,[sx,sy,sw,sh]=place.sign
    button.className='land';button.setAttribute('aria-label',place.name)
    button.style.cssText='left:'+100*x/art.width+'%;top:'+100*y/art.height+'%;width:'+100*w/art.width+'%;height:'+100*h/art.height+'%'
    glow.className='glow'
    glow.style.cssText='left:'+(sx-x)*100/w+'%;top:'+(sy-y)*100/h+'%;width:'+sw*100/w+'%;height:'+sh*100/h+'%'
    button.append(glow)
    if(place===magicBook)button.id='openPinyin'
    else button.onclick=()=>show({type:'area',id})
    $('lands').append(button)
  }
  places.forEach(addDoor)
  addDoor(magicBook)
  for(const type of Object.keys(shelves))$(type).onclick=()=>show({type})
  $('welcome').onclick=()=>speak('welcome',true)
  $('stars').onclick=()=>show({type:'book'})
  sounds.onclick=mute
  $('settings').onclick=()=>show({type:'prefs'})
  pinyin=window.setupPinyin({icon,prefs,show,sync,mute,speak,quiet,pop,note,collected,badges,paintToys})
  function indexCards(){
    const quick=$('quick')
    extras.clear(quick)
    quick.innerHTML='<h2>玩法图鉴</h2>'+cardGrid(allCards(),true)
    paintToys(quick);extras.paint(quick)
  }
  indexCards()
  $('morePinyin').onclick=()=>show({type:'area',id:5})
  function refreshList(){
    const focus=document.activeElement?.dataset.card
    const position=popup.scrollTop
    show(current,false,focus)
    popup.scrollTop=position
  }
  extras.load().then(added=>{
    if(!added)return
    $('morePinyin').hidden=extras.ids('pinyin').length===0
    indexCards()
    if(current?.type==='area'||current?.type==='book'||shelves[current?.type])refreshList()
    else sync()
  })
  window.addEventListener('storage',e=>{
    if(e.key===extras.storageKey){
      extras.refresh()
      if(current?.type==='newGames')refreshList()
      else sync()
    }else if(e.key===libraryKey){
      library=readLibrary()
      if(current?.type==='favorites'||current?.type==='recent')refreshList()
      else if(current?.type==='card')updateHeart(current.id)
    }
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();sync()})
  window.addEventListener('pagehide',quiet)
  reduced.addEventListener('change',e=>{if(!explicitMotion){prefs.motion=!e.matches;sync()}})
  function ready(){
    document.body.style.setProperty('--landscape','url("'+$('art').src+'")')
    liveScene=window.startIsland($('art'),$('life'))
    sync()
  }
  sync()
  if($('art').naturalWidth)ready()
  else $('art').addEventListener('load',ready,{once:true})
})()
