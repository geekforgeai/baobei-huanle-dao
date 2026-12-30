'use strict'
// The full-size illustration is shared by the doors and the card portraits.
window.setupPinyin = function setupPinyin(ui){
  const $=id=>document.getElementById(id)
  const home=$('home'), hub=$('pinyinHub'), image=$('pyArt'), doors=$('pyDoors')
  const sounds=$('pySound'), enter=$('openPinyin')
  // The standalone lobby download has no adjacent book, even in a local viewer.
  if(document.querySelector('meta[name="island-catalog"]')&&/^https?:$/.test(location.protocol)){
    $('pyMagicBook').setAttribute('href','pinyin-book/')
    $('pyMagicBook').hidden=false
    $('pyMagicBook').addEventListener('click',()=>ui.quiet())
  }
  const games=[
    ['拼音气球',12, 108,100,433,398, 190,409,311,86],
    ['拼音小火车',14, 555,158,539,343, 680,409,315,88],
    ['声调滑滑梯',15, 1100,114,510,390, 1164,412,380,90],
    ['声母找朋友',13, 98,502,462,357, 193,743,330,100],
    ['看图选拼音',16, 586,509,501,350, 643,747,379,95],
    ['拼音描描乐',17, 1098,510,459,349, 1120,745,371,96]
  ]
  for(const [name,id,x,y,w,h,sx,sy,sw,sh] of games){
    const el=document.createElement('button')
    el.className='py-door'
    el.setAttribute('aria-label',name)
    el.style.cssText='left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%'
    const label=document.createElement('span')
    label.className='py-door-label'
    label.style.cssText='left:'+(sx-x)*100/w+'%;top:'+(sy-y)*100/h+'%;width:'+sw*100/w+'%;height:'+sh*100/h+'%'
    el.dataset.card=id
    label.innerHTML='<i class="ready-game">'+ui.icon('play')+'</i>'
    el.append(label)
    doors.append(el)
  }
  const glyph=k=>k==='a'?'ɑ':k==='v'?'ü':k
  const bank=hub.querySelector('.py-practice')
  for(const [name,letters] of [['单韵母','aoeiuv'],['声母','bpmfdtnl']]){
    const group=document.createElement('div')
    group.className='py-row'
    group.innerHTML='<h3>'+name+'</h3>'
    for(const k of letters){
      const item=document.createElement('button')
      item.textContent=glyph(k)
      item.setAttribute('aria-label','听一听 '+item.textContent)
      item.onclick=()=>{
        if(!ui.prefs.sound||!ui.prefs.voice)return ui.note('打开声音和中文讲解，就能听发音啦。')
        ui.speak('py_'+k,true)
      }
      group.append(item)
    }
    bank.append(group)
  }
  const toTop=()=>window.scrollTo(0,0)
  function exit(){
    ui.quiet()
    hub.hidden=true;home.hidden=false
    toTop();ui.sync();enter.focus({preventScroll:true})
  }
  enter.onclick=()=>{
    home.hidden=true;hub.hidden=false
    toTop();ui.sync();$('pyBack').focus({preventScroll:true})
    ui.speak('pyWelcome')
  }
  $('pyBack').innerHTML=ui.icon('back')
  $('pyBack').onclick=exit
  $('pyStars').insertAdjacentHTML('afterbegin',ui.icon('star'))
  $('pyStars').onclick=()=>ui.show({type:'book'})
  $('pyPrefs').innerHTML=ui.icon('gear')
  $('pyPrefs').onclick=()=>ui.show({type:'prefs'})
  sounds.onclick=ui.mute
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!hub.hidden&&!$('popup').open&&!$('play').open)exit()
  })
  image.addEventListener('load',()=>ui.paintToys(document),{once:true})
  function paint(canvas,id){
    if(!image.naturalWidth)return
    const ctx=canvas.getContext('2d')
    const crop={
      12:[161,85,330,322],13:[138,501,405,240],
      14:[564,168,498,240],15:[1115,107,464,300],
      16:[612,495,436,250],17:[1115,504,408,237]
    }[id]
    const h=canvas.width*crop[3]/crop[2]
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(image,...crop,0,(canvas.height-h)/2,canvas.width,h)
  }
  function sync(){
    $('close').setAttribute('aria-label',hub.hidden?'回到小岛':'返回拼音乐园')
    if(hub.hidden)return
    $('pyStars').setAttribute('aria-label',$('stars').getAttribute('aria-label'))
    $('pyCount').textContent=$('count').textContent
    sounds.setAttribute('aria-pressed',String(ui.prefs.sound))
    sounds.innerHTML=ui.icon(ui.prefs.sound?'audio':'mute')
    for(const b of doors.querySelectorAll('[data-card]')){
      const count=[0,1,2].filter(n=>ui.badges.has(b.dataset.card+'-'+n)).length
      b.querySelector('.ready-game').innerHTML=ui.icon(count===3?'star':'play')
    }
  }
  return {sync,exit,paint}
}