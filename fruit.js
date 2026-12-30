'use strict'
;(() => {
  // SVG symbols keep the same model, highlights and leaves in each size.
  const types = [
    ['apple','苹果','个','#ff9270','#f43339','#ae0730'],
    ['banana','香蕉','根','#ffff88','#ffd139','#ef800d'],
    ['pear','梨','个','#faff91','#c7de42','#719508'],
    ['orange','橘子','个','#ffdb70','#ff9920','#e85a0b'],
    ['berry','草莓','颗','#ff8882','#ff3847','#ae0b3c']
  ]
  const gradient = (id,a,b,c) => '<radialGradient id="fm-'+id+'" cx="32%" cy="24%" r="78%"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>'
  const leaf = '<path d="M59 35Q58 12 89 12Q87 38 59 35" fill="url(#fm-leaf)"/><path d="M60 34Q71 22 83 17" fill="none" stroke="#5e950c" stroke-width="2.2" stroke-linecap="round"/>'
  const stem = '<path d="M60 38Q60 24 50 17" stroke="#7c4521" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M58 30L51 19" stroke="#cb8847" stroke-linecap="round" stroke-width="3"/>'
  const shine = '<ellipse cx="33" cy="53" rx="5" ry="10" transform="rotate(33 33 53)" fill="#fff" opacity=".72"/><circle cx="28" cy="67" r="2.8" fill="white" opacity=".65"/>'
  const shapes = {
    apple:stem+'<path d="M60 36C17 18 5 60 26 93C40 115 48 104 60 105C73 106 82 114 95 93C116 59 101 18 60 36"/>'+leaf+shine,
    banana:'<path d="M90 12L102 15Q98 26 104 43C117 79 80 111 22 91L12 84L14 78Q79 80 90 12"/><path d="M88 28Q108 91 42 104C26 108 13 97 11 91L16 84Q67 84 78 30Z"/><path d="M22 91Q69 97 85 43M101 46Q104 80 71 93" fill="none" stroke="#ffef74" stroke-width="5" stroke-linecap="round"/><path d="M88 21L91 10L104 13L101 23ZM11 83L18 84L14 96L8 91Z" fill="#885232"/>',
    pear:'<g transform="translate(0 -11)">'+stem+leaf+'</g><path d="M60 23C37 23 46 43 29 62C7 87 26 109 60 109C95 109 112 86 91 62C75 45 84 23 60 23"/><ellipse cx="36" cy="74" rx="5.5" ry="11" transform="rotate(23 36 74)" fill="#fff" opacity=".69"/>',
    orange:'<ellipse cx="60" cy="67" rx="46" ry="41"/>'+shine+'<g transform="translate(7 3) rotate(-11 60 25)">'+leaf+'<path d="M58 30Q48 1 22 15Q38 36 58 30" fill="url(#fm-leaf)"/></g><path d="M74 90h.5M83 80h.5M87 88h.5M75 77h.5" fill="none" stroke="#ffca56" stroke-linecap="round" stroke-width="4"/>',
    berry:'<path d="M60 28C-6 19 23 81 47 103Q60 115 74 103C99 77 124 19 60 28"/><path d="M59 23Q38 6 32 13L43 28L22 35Q34 43 52 37L60 51L67 37Q83 44 99 33L76 28L86 12Q74 7 59 23" fill="url(#fm-leaf)"/>'+[[37,50],[51,58],[69,58],[83,50],[60,72],[42,71],[78,71],[52,88],[68,88]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="2.6" ry="4" fill="#ffe480"/>').join('')
  }
  const symbols='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+gradient('leaf','#c0f549','#65b923','#388416')+
    types.map(([key,,,a,b,c])=>gradient(key,a,b,c)+'<symbol id="fm-art-'+key+'" viewBox="0 0 120 120"><g fill="url(#fm-'+key+')">'+shapes[key]+'</g></symbol>').join('')+'</defs></svg>'
  const art = key => '<svg viewBox="0 0 120 120" aria-hidden="true"><use href="#fm-art-'+key+'"/></svg>'
  const draw = list => list[Math.floor(Math.random()*list.length)]

  window.islandGames[2]=function fruitMarket(api) {
    const level=api.level, available=types.slice(), orders=2+level
    while(available.length>3+level)available.splice(Math.floor(Math.random()*available.length),1)
    const shop=document.createElement('div')
    shop.className='fruit-shop'
    shop.dataset.orders=orders
    shop.innerHTML=symbols+
      '<div class="fruit-awning" aria-hidden="true">'+('<i></i>'.repeat(13))+'</div>'+
      '<div class="fruit-customer"><canvas width="320" height="320" aria-hidden="true"></canvas>'+
      '<button class="fruit-ticket" aria-label="再听一遍订单"></button></div>'+
      '<div class="fruit-basket" role="group" aria-label="购物篮"><div class="fruit-handle"></div><div class="fruit-slots"></div><strong></strong></div>'+
      '<div class="fruit-shelf">'+available.map(([key,name])=>'<button class="fruit-pick" data-fruit="'+key+'" aria-label="'+name+'">'+art(key)+'<span>'+name+'</span></button>').join('')+'</div>'
    api.root.append(shop)
    const $=s=>shop.querySelector(s), basket=$('.fruit-basket'), ticket=$('.fruit-ticket'), slots=$('.fruit-slots')
    const picks=[...shop.querySelectorAll('.fruit-pick')]
    const canvas=$('canvas'), ctx=canvas.getContext('2d')
    const faces=[[0,0,378,389],[378,0,362,389],[740,0,334,389],[1074,0,374,389],[0,722,372,364],[1092,722,356,364]]
    let order=-1,customer=-1, wanted='',count=0,needed=0,locked=false,drag,flash=0
    function ask(){
      if(locked)return
      const key=wanted+count
      api.say(window.islandLines[key],key)
    }
    ticket.onclick=ask
    let audible
    function refreshTicket(){
      if(!wanted)return
      const name=types.find(t=>t[0]===wanted)[1]
      ticket.setAttribute('aria-label','订单，'+name+'，'+count+(audible?'，再听一次':'，查看订单'))
      ticket.querySelector('i').innerHTML=api.icon(audible?'audio':'mute')
    }
    api.onSound(on=>{audible=on;refreshTicket()})
    function next(){
      order++
      locked=false
      const [key]=draw(available.filter(t=>t[0]!==wanted))
      wanted=key
      count=needed=draw([[1,2],[2,3,4],[3,4,5]][level])
      customer=draw(faces.map((_,i)=>i).filter(i=>i!==customer))
      const [x,y,w,h]=faces[customer]
      const scale=320/Math.max(w,h)
      ctx.clearRect(0,0,320,320)
      ctx.drawImage(api.animals,x,y,w,h,(320-w*scale)/2,(320-h*scale)/2,w*scale,h*scale)
      shop.dataset.order=order
      shop.dataset.want=wanted
      shop.dataset.remaining=needed
      shop.classList.remove('filled')
      ticket.innerHTML=art(key)+'<b>× '+needed+'</b><i></i>'
      refreshTicket()
      slots.innerHTML='<i></i>'.repeat(needed)
      $('strong').textContent='0 / '+count
      ask()
    }
    function clear(){
      flash++
      for(const el of picks)el.classList.remove('is-hint','is-other')
      basket.classList.remove('is-over')
    }
    function put(button){
      if(locked)return
      clear()
      const key=button.dataset.fruit
      if(key!==wanted){
        api.say('看一看，客人想要什么水果？','wrong2')
        button.classList.add('is-other')
        const token=flash
        api.later(()=>{if(flash===token)clear()},600)
        return
      }
      slots.children[count-needed].innerHTML=art(key)
      needed--
      shop.dataset.remaining=needed
      $('strong').textContent=(count-needed)+' / '+count
      api.pop(!needed)
      if(needed){api.say('再放 '+needed+' '+types.find(t=>t[0]===key)[2]+'，就装好啦！');return}
      locked=true
      shop.classList.add('filled')
      api.quiet()
      api.progress(order+1,orders)
      api.say(order+1===orders?'小店长，订单全都完成啦！':'装好啦，看看下一位客人！')
      api.later(()=>order+1===orders ? api.win('送出了 '+orders+' 篮水果！') : next(),960)
    }
    function over(x,y){
      const r=basket.getBoundingClientRect()
      return x>r.left-14&&x<r.right+14&&y>r.top-14&&y<r.bottom+14
    }
    function cancel(){
      if(!drag)return
      drag.ghost?.remove()
      drag.button.classList.remove('carrying')
      basket.classList.remove('is-over')
      drag=null
    }
    for(const button of picks){
      button.onclick=e=>{if(e.detail===0&&!drag)put(button)}
      button.onpointerdown=e=>{
        if(locked||drag||e.button!==0)return
        e.preventDefault()
        button.setPointerCapture(e.pointerId)
        drag={button,x:e.clientX,y:e.clientY,id:e.pointerId}
      }
      button.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return
        if(!drag.ghost){
          if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
          drag.ghost=document.createElement('div')
          drag.ghost.className='fruit-ghost'
          drag.ghost.innerHTML=art(button.dataset.fruit)
          drag.ghost.style.width=button.querySelector('svg').getBoundingClientRect().width+'px'
          shop.append(drag.ghost)
          button.classList.add('carrying')
        }
        drag.ghost.style.left=e.clientX+'px'
        drag.ghost.style.top=e.clientY+'px'
        basket.classList.toggle('is-over',over(e.clientX,e.clientY))
      }
      button.onlostpointercapture=button.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel()}
      button.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return
        const tapped=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12&&!drag.ghost
        cancel()
        if(tapped||over(e.clientX,e.clientY))put(button)
        else api.say('把水果拖到篮子里，或直接点一下。')
      }
    }
    api.hint(()=>{
      if(locked)return
      clear()
      picks.find(el=>el.dataset.fruit===wanted).classList.add('is-hint')
      api.say('点一下发光的水果吧。','hint2')
    })
    api.progress(0,orders)
    next()
    // The old touch coordinates can land on the basket after a rotation.
    window.addEventListener('resize',cancel)
    document.addEventListener('visibilitychange',cancel)
    return ()=>{
      window.removeEventListener('resize',cancel)
      document.removeEventListener('visibilitychange',cancel)
      cancel()
    }
  }
})()
