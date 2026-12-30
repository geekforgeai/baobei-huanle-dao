'use strict'
// The strings attach to fixed hit areas. Only the rubber and ribbons bob in the wind.
window.islandGames[12]=function balloons(api){
  const level=api.level, count=2+level, total=4+level
  const pool=[...['aoe','iuv','aoeiuv'][level]]
  const glyph=k=>k==='a'?'ɑ':k==='v'?'ü':k
  function mix(items){
    for(let i=items.length-1;i>0;--i){
      const j=Math.floor(Math.random()*(i+1))
      ;[items[i],items[j]]=[items[j],items[i]]
    }
    return items
  }
  const deck=mix([...pool])
  if(deck.length<total)deck.push(...mix(pool.filter(k=>k!==deck.at(-1))).slice(0,total-deck.length))
  const game=document.createElement('div')
  game.className='py-flight'
  game.dataset.size=count
  game.innerHTML='<svg class="py-strings" aria-hidden="true"></svg><div class="py-choices" role="group" aria-label="拼音气球"></div>'+
    '<button class="py-listen"><span class="py-pilot"><canvas width="334" height="389" aria-hidden="true"></canvas><i class="py-basket"><i></i></i></span>'+
    '<span class="py-speech"></span></button>'
  api.root.append(game)
  const row=game.querySelector('.py-choices'),rope=game.querySelector('.py-strings')
  const listen=game.querySelector('.py-listen'),speech=game.querySelector('.py-speech')
  const pilot=game.querySelector('.py-pilot')
  // The rabbit is the third portrait in the shared illustration. Clip along its ears.
  const c=pilot.querySelector('canvas').getContext('2d')
  c.clip(new Path2D('M64 178 C35 108 45 26 83 26 C124 17 155 80 160 144 L173 144 C179 77 211 22 244 26 C282 21 303 101 267 178 C315 223 319 315 270 350 C222 390 115 388 63 350 C10 316 16 227 64 178Z'))
  c.drawImage(api.animals,740,0,334,389,0,0,334,389)
  let step=0,locked=false,errors=0,audible=false,clue=false
  function strings(){
    const base=game.getBoundingClientRect(),box=pilot.getBoundingClientRect()
    const x=box.x-base.x+box.width*.5, y=box.y-base.y+box.height*.75
    rope.innerHTML=Array.from(row.children,btn=>{
      const r=btn.getBoundingClientRect()
      const sx=r.x-base.x+r.width/2,sy=r.y-base.y+r.height*.93
      return '<path d="M'+sx+' '+sy+' Q'+(sx*.8+x*.2)+' '+(sy*.14+y*.86)+' '+x+' '+y+'"/>'
    }).join('')
  }
  const observer=new ResizeObserver(strings)
  observer.observe(game)
  function display(){
    const label=glyph(deck[step]), reveal=clue||!audible||locked
    speech.innerHTML=(audible?api.icon('audio'):'')+
      (reveal?'<strong>'+label+'</strong>':'<span>再听一次</span>')
    listen.setAttribute('aria-label',audible?'听小兔子再读一次':'看提示，找 '+label)
  }
  function ask(){
    if(locked)return
    display()
    api.say(audible?'听一听，点气球':'找一找，哪个是 '+glyph(deck[step])+'？','py_'+deck[step])
  }
  function hint(){
    if(locked)return
    clue=true
    row.querySelector('[data-sound="'+deck[step]+'"]').classList.add('is-hint')
    display()
    api.say('点点发光的气球','py_'+deck[step])
  }
  function answer(btn){
    if(locked||!row.contains(btn))return
    if(btn.dataset.sound!==deck[step]){
      ++errors
      btn.classList.add('is-wrong')
      api.later(()=>btn.classList.remove('is-wrong'),420)
      if(errors>=2)return hint()
      api.say('再听一遍，慢慢找','py_'+deck[step])
      return
    }
    locked=true;api.progress(step+1,total)
    display()
    btn.classList.remove('is-hint')
    btn.classList.add('is-right')
    rope.children[Array.from(row.children).indexOf(btn)]?.classList.add('cut')
    api.pop(true)
    api.say('找对啦！  '+glyph(deck[step]),'pyYes')
    api.later(()=>{
      if(step+1===total)return api.win('帮小兔子找到了 '+total+' 个气球！')
      ++step
      next()
    },1210)
  }
  function next(){
    errors=0;locked=false;clue=false
    const wanted=deck[step]
    game.dataset.step=step;game.dataset.target=wanted
    const choices=mix([wanted,...mix(pool.filter(k=>k!==wanted)).slice(0,count-1)])
    const colors=mix(['rose','sun','ocean','grape','mint'])
    const keepFocus=row.contains(document.activeElement)
    row.replaceChildren()
    choices.forEach((k,i)=>{
      const btn=document.createElement('button')
      btn.className='py-balloon '+colors[i];btn.dataset.sound=k
      btn.setAttribute('aria-label','气球 '+glyph(k))
      btn.style.setProperty('--lag',(-.85*i)+'s')
      btn.innerHTML='<span class="py-float"><span class="py-gloss">'+glyph(k)+'</span></span><i class="py-burst">'+api.icon('star')+'</i>'
      btn.onclick=()=>answer(btn)
      row.append(btn)
    })
    strings()
    if(keepFocus)listen.focus({preventScroll:true})
    ask()
  }
  api.onSound(on=>{
    audible=on
    if(!row.childElementCount)return
    if(locked)display()
    else ask()
  })
  listen.onclick=()=>audible?ask():hint()
  api.hint(hint)
  api.progress(0,total)
  next()
  return ()=>observer.disconnect()
}