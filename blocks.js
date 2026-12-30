'use strict'
;(() => {
  const W=830,H=650, CX=W/2, FLOOR=570, platform={x:CX,w:376}
  const colors=[
    ['#ffa888','#ff604d','#d03c36','红色'], ['#7bdcff','#299ded','#1957bf','蓝色'],
    ['#fff083','#ffbd21','#ea7613','黄色'], ['#9cf190','#42cb76','#0b905b','绿色'],
    ['#e2b6ff','#ae7aee','#7c4cc4','紫色'], ['#ffb3d6','#ff76ac','#df3c79','粉色'],
    ['#93fff4','#3cd7d7','#0896ae','青色']
  ]
  function bitmap(w,h) {
    const el=document.createElement('canvas')
    el.width=2*w;el.height=2*h
    el.setAttribute('aria-hidden','true')
    el.getContext('2d').scale(2,2)
    return el
  }
  function gradient(c,y,h,...stops){
    const g=c.createLinearGradient(0,y,0,y+h)
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
    return g
  }
  function pill(c,x,y,w,h,r,color) {
    const rr=Math.min(r,w/2,h/2)
    c.beginPath()
    c.moveTo(x+rr,y)
    c.arcTo(x+w,y,x+w,y+h,rr)
    c.arcTo(x+w,y+h,x,y+h,rr)
    c.arcTo(x,y+h,x,y,rr)
    c.arcTo(x,y,x+w,y,rr)
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  function oval(c,x,y,a,b,color){
    c.beginPath()
    c.ellipse(x,y,a,b,0,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  function star(c,x,y,r,color) {
    c.beginPath()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, l=(i%2?.53:1)*r
      c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l)
    }
    c.closePath()
    c.lineJoin='round'
    c.lineWidth=r*.21
    c.strokeStyle=c.fillStyle=color
    c.stroke()
    c.fill()
  }
  function face(c,x,y,scale,kind){
    c.save()
    c.translate(x,y);c.scale(scale,scale)
    const cocoa='#5b2a2c'
    for(const d of [-1,1]){
      oval(c,d*36,8,9,5,'#fd6763b0')
      const closed=kind===3 || (kind===5&&d===1)
      if(closed){
        c.beginPath()
        c.moveTo(d*24-5,-2)
        c.quadraticCurveTo(d*24,-13,d*24+5,-2)
        c.lineWidth=4;c.lineCap='round';c.strokeStyle=cocoa;c.stroke()
      }else{
        oval(c,d*24,-3,5.3,7.8,cocoa)
        oval(c,d*24-1.5,-6,1.9,2,'#fff')
      }
    }
    c.beginPath()
    c.moveTo(-8,5)
    if(kind%2===0){
      c.bezierCurveTo(-6,21,6,21,8,5)
      c.closePath();c.fillStyle=cocoa;c.fill()
      oval(c,0,13,4.7,2.7,'#ff8a9c')
    }else{
      c.quadraticCurveTo(0,15,8,5)
      c.lineWidth=3.7;c.lineCap='round';c.strokeStyle=cocoa;c.stroke()
    }
    c.restore()
  }
  function makeBlock(w,h,id) {
    const img=bitmap(w,h),c=img.getContext('2d')
    const [light,mid,dark]=colors[id],r=Math.min(h*.22,21)
    pill(c,0,0,w,h,r,dark)
    pill(c,0,0,w,h*.91,r,gradient(c,0,h,light,mid,dark))
    pill(c,1,1,w-2,h*.88,r,gradient(c,0,h,'#ffffffa1','#ffffff00','#ffffff03'))
    pill(c,3,h*.11,w-6,h*.76,r*.84,gradient(c,h*.1,h*.76,light,mid,mid))
    // Recessed rim, satin glints, and a different expression on every brick.
    pill(c,r*.7,2,w-r*1.4,h*.055,4,'#ffffff8a')
    pill(c,4,r,4,h*.43,2,'#ffffff42')
    pill(c,w-8,r,4,h*.52,2,'#651a3821')
    pill(c,r*.82,h*.88,w-r*1.64,h*.024,2,'#ffffff4d')
    face(c,w*.5,h*.49,Math.min(w/145,h/60),id)
    for(const d of [-1,1]){
      const x=w*.5+d*w*.362, y=h*.5, size=Math.min(w*.064,h*.164)
      const motif=(x,y,color)=>{
        if(id%3===0)star(c,x,y,size,color)
        else if(id%3===1)oval(c,x,y,size*.84,size*.84,color)
        else{
          for(let j=0;j<5;j++)oval(c,x+Math.sin(j*1.2566)*size*.65,y-Math.cos(j*1.2566)*size*.65,size*.52,size*.52,color)
        }
      }
      motif(x,y+2,dark);motif(x,y-1,'#fff6c3')
      if(id%3===2)oval(c,x,y-1,size*.4,size*.4,mid)
    }
    return img
  }
  // Painted once per round. All stage positions are in the same game coordinates,
  // independent of the device orientation or the canvas backing resolution.
  function makeBackdrop(total,unit){
    const img=bitmap(W,H), c=img.getContext('2d')
    c.fillStyle=gradient(c,0,H,'#56ccff','#acebff','#edfff2');c.fillRect(0,0,W,H)
    function cloud(x,y,k) {
      c.save();c.translate(x,y);c.scale(k,k)
      for(const color of ['#85d5f4','#deeff4','#fffcf3']){
        c.translate(0,-5)
        pill(c,-76,-20,152,49,23,color)
        oval(c,-32,-14,27,29,color)
        oval(c,10,-25,37,40,color)
        oval(c,47,-9,27,27,color)
      }
      c.restore()
    }
    cloud(670,165,.85);cloud(166,240,.63);cloud(791,316,.53)
    c.save()
    c.translate(185,116)
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6)
      pill(c,-6,-84,12,20,6,'#fff497')
    }
    oval(c,0,0,56,56,gradient(c,-55,110,'#ffff9c','#ffb733'))
    oval(c,-19,-32,14,6,'#fffdd795')
    face(c,0,5,.96,3)
    c.restore()
    // String of cloth pennants above the tallest tower.
    c.save()
    c.beginPath();c.moveTo(263,-10);c.quadraticCurveTo(511,66,759,-10)
    c.strokeStyle='#fdf0ce';c.lineWidth=4;c.stroke()
    for(let i=0;i<9;i++){
      const u=(i+1)/10
      c.save()
      c.translate(263+496*u,-10+152*u*(1-u))
      c.rotate(Math.atan((152-304*u)/496))
      c.beginPath()
      c.moveTo(-18,0);c.lineTo(18,0);c.lineTo(0,32);c.closePath()
      const [bright,fill]=colors[(i+2)%7]
      c.fillStyle=gradient(c,0,32,bright,fill);c.fill()
      c.strokeStyle=bright;c.lineJoin='round';c.lineWidth=2;c.stroke()
      c.restore()
    }
    c.restore()
    for(const [x,y,w,h,col] of [[210,550,455,188,'#69d3b6'],[733,514,319,176,'#53c7a6'],[762,599,356,190,'#ade35a'],[106,583,325,167,'#8ed558'],[420,758,835,266,'#71c448']]){
      oval(c,x,y,w,h,gradient(c,y-h,h,col,'#62bd4a'))
    }
    for(const [x,y,s] of [[20,456,.78],[728,453,1.05],[794,476,.69],[116,492,.95]]){
      c.save();c.translate(x,y);c.scale(s,s)
      pill(c,-10,-76,20,86,10,gradient(c,-64,76,'#925133','#bb7431'))
      for(const [u,v,r] of [[-21,-85,36],[24,-87,33],[0,-123,42]]){
        oval(c,u,v,r,r*1.08,gradient(c,v-r,r*2,'#caef51','#80c52f','#42a645'))
        oval(c,u-13,v-r*.58,9,6,'#f4ff9366')
      }
      c.restore()
    }
    for(const [x,y,k] of [[64,556,1],[120,592,.68],[220,497,.55],[662,549,.78],[750,585,1.15],[798,518,.61]]){
      pill(c,x-3,y+3,6,28*k,3,'#249444')
      for(let j=0;j<5;j++)oval(c,x+Math.sin(j*1.2566)*12*k,y-Math.cos(j*1.2566)*12*k,k*9,k*9,'#fffdf5')
      oval(c,x,y,k*8,k*8,'#ffac12')
    }
    for(const [x,y] of [[63,649],[740,500],[158,555],[710,634],[286,522],[553,540]]){
      oval(c,x,y,6,2,'#dbffa682')
      oval(c,x+14,y-8,4,2,'#e9ff9880')
      oval(c,x+6,y+4,8,3,'#38892540')
    }
    oval(c,CX,605,235,24,'#347b3575')
    pill(c,CX-188,FLOOR,376,40,15,'#a55c33')
    pill(c,CX-188,FLOOR,376,30,15,gradient(c,FLOOR,30,'#ffebac','#ffce72','#dc863d'))
    pill(c,CX-177,FLOOR+2,354,6,3,'#ffffbc')
    for(const x of [CX-162,CX+162]){
      oval(c,x,FLOOR+17,7,7,'#ad5c23')
      oval(c,x,FLOOR+15,6,6,'#ffe098')
    }
    const markerX=68, end=FLOOR-total*unit
    pill(c,markerX-13,end-15,26,total*unit+25,13,'#9a6030')
    pill(c,markerX-11,end-15,22,total*unit+18,11,gradient(c,end,total*unit,'#fff29a','#feae3d'))
    star(c,markerX,end-21,34,'#dd8524')
    star(c,markerX,end-25,33,'#fff9de')
    star(c,markerX,end-25,26,'#ffd130')
    return img
  }
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  // Test the centre of mass of all bricks above each joint against the
  // actual contact patch. All blocks share the same thickness and density.
  function check(stack) {
    let moment=0,mass=0
    for(let i=stack.length-1;i>=0;i--){
      const p=stack[i],below=stack[i-1]||platform
      moment+=p.x*p.w
      mass+=p.w
      const x=moment/mass
      const left=Math.max(below.x-below.w/2,p.x-p.w/2)
      const right=Math.min(below.x+below.w/2,p.x+p.w/2)
      if(x<left+2||x>right-2){
        const side=x<left+2?-1:1
        return {index:i,side,pivot:side>0?right:left,empty:right<=left}
      }
    }
    return null
  }

  window.islandGames[7] = function blocks(api) {
    const level=api.level,total=[3,5,7][level]
    const h=[132,93,70][level]
    const blockWidths = [[336,257,180],[340,294,249,204,159],[348,315,282,249,216,183,150]][level]
    const palette=[...colors.keys()]
    const all=blockWidths.map((w,id)=>{
      const color=palette.splice(Math.floor(Math.random()*palette.length),1)[0]
      return {id,w,color,img:makeBlock(w,h,color),x:CX}
    })
    const game=document.createElement('div')
    game.className='blocks-game'
    game.innerHTML=
      '<div class="block-zone" role="group" aria-label="积木台">'+
      '<button type="button" class="block-target" aria-label="放到金框里"></button></div>'+
      '<div class="block-tray" role="group" aria-label="选一块积木">'+
      '<button type="button" class="block-pick"></button>'.repeat(3)+'</div>'
    api.root.append(game)
    const zone=game.querySelector('.block-zone'), target=game.querySelector('.block-target')
    const buttons=[...game.querySelectorAll('.block-pick')]
    const bg=makeBackdrop(total,h)
    const scene=bitmap(W,H),ctx=scene.getContext('2d')
    zone.prepend(scene)
    const stack=[]
    let choice=null,drag=null,aim=CX,frame=0,stage='ready'
    const top=()=>FLOOR-stack.length*h
    const state=value=>{stage=game.dataset.state=value}
    const available=()=>all.filter(p=>!stack.includes(p))
    const art=p=>p||choice||available()[0]

    function updateTray(){
      // Keep the broadest remaining piece within reach, plus two smaller options.
      const left=available()
      const options=left.length<=3?left:[left[0],left[Math.floor(left.length/2)],left[left.length-1]]
      buttons.forEach((b,i)=>{
        const p=options[i]
        b.disabled=!p
        b.replaceChildren()
        b.classList.remove('is-hint')
        b.setAttribute('aria-pressed','false')
        b.piece=p
        if(p){
          b.append(p.img)
          b.dataset.piece=p.id
          b.dataset.width=p.w
          b.setAttribute('aria-label',colors[p.color][3]+'积木，'+(i===0?'最大的一块':'第'+(i+1)+'块'))
          p.img.style.width=(p.w/365*100)+'%'
          p.img.style.aspectRatio=p.w+'/'+h
        }else{
          delete b.dataset.piece
          delete b.dataset.width
          b.setAttribute('aria-label','已搭好')
        }
      })
    }
    // The recommended centre must also balance all lower joints under this load.
    // Try the top centre first. If a very crooked stack has no safe spot, steady it.
    function guide(p){
      const support=stack.at(-1)||platform
      const start=clamp(support.x,p.w/2+5,W-p.w/2-5)
      for(let d=0;d<=W;d+=2){
        for(const x of [start-d,start+d]){
          if(x>=p.w/2 && x<=W-p.w/2 && !check([...stack,{x,w:p.w}]))return x
        }
      }
      for(const b of stack)b.x=CX
      return CX
    }
    function paintBlock(p,x,base){
      ctx.drawImage(p.img,x-p.w/2,base-h,p.w,h)
    }
    function paint(n=stack.length){
      ctx.drawImage(bg,0,0,W,H)
      for(let i=0;i<total;i++){
        const y=FLOOR-h*(i+.5)
        oval(ctx,68,y+3,24,24,'#b67632')
        oval(ctx,68,y,24,24,'#fff8db')
        if(i<n)oval(ctx,68,y,20,20,'#28b76a')
        ctx.fillStyle=i<n?'#fff':'#874820'
        ctx.font='900 29px system-ui, sans-serif'
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillText(i<n?'✓':i+1,68,y)
      }
      for(let i=0;i<n;i++)paintBlock(stack[i],stack[i].x,FLOOR-i*h)
    }
    function showTarget(){
      const p=art()
      aim=guide(p)
      target.style.width=p.w/W*100+'%'
      target.style.height=h/H*100+'%'
      target.style.left=(aim-p.w/2)/W*100+'%'
      target.style.top=(top()-h)/H*100+'%'
      paint()
    }
    function choose(p,hint=false){
      choice=p
      for(const b of buttons){
        b.setAttribute('aria-pressed',String(!!p&&p===b.piece))
        b.classList.toggle('is-hint',hint&&p===b.piece)
      }
      target.classList.toggle('is-hint',hint)
      showTarget()
    }
    function ready(){
      state('ready')
      updateTray()
      choose(null)
    }
    function animate(ms,step,finish){
      if(!api.motion()){finish();return}
      const start=performance.now()
      function tick(now){
        const t=clamp((now-start)/ms,0,1)
        if(t<1){step(t);frame=requestAnimationFrame(tick)}
        else finish()
      }
      frame=requestAnimationFrame(tick)
    }
    function tip(joint,keyboard){
      const {index,side,pivot,empty}=joint
      const foot=FLOOR-index*h
      state('tipping')
      api.say('有点歪啦，往中间放一放。')
      animate(690,t=>{
        paint(index)
        ctx.save()
        const u=empty?t:Math.max(0,(t-.38)/.62)
        const angle=side*(empty?u*.35:.10*Math.sin(t*16)*(1-u)+u*u*1.18)
        ctx.translate(pivot+side*130*u,foot+u*u*430)
        ctx.rotate(angle)
        for(let i=index;i<stack.length;i++){
          paintBlock(stack[i],stack[i].x-pivot+side*(i-index)*48*u,(index-i)*h)
        }
        ctx.restore()
      },()=>{
        stack.length=index
        api.progress(stack.length,total)
        ready()
        choose(available()[0],true)
        if(keyboard)target.focus({preventScroll:true})
      })
    }
    function settle(p,keyboard){
      stack.push(p)
      const joint=check(stack)
      if(joint)return tip(joint,keyboard)
      paint()
      api.progress(stack.length,total)
      api.pop(true)
      if(stack.length===total){
        state('won')
        updateTray()
        const x=p.x,y=top()-39
        star(ctx,x,y+4,31,'#d2731e')
        star(ctx,x,y,32,'#fff3ba')
        star(ctx,x,y,27,'#ffca20')
        star(ctx,x-51,y+5,12,'#fff4a0')
        star(ctx,x+51,y+5,12,'#fff4a0')
        api.say('小楼搭好啦！')
        api.later(()=>api.win('一起搭了 '+total+' 层积木！'),800)
      }else{
        api.say('稳稳的，再来一块吧！')
        ready()
        if(keyboard)buttons[0].focus({preventScroll:true})
      }
    }
    function place(x,y,keyboard=false){
      if(stage!=='ready'||drag)return
      if(!choice){api.say('先选一块积木吧！');return}
      const p=choice,base=top()
      p.x=Math.abs(x-aim)<[85,57,34][level]?aim:clamp(x,0,W)
      const drop=clamp(base-y-h/2,Math.min(h*.8,base-h),base-h)
      state('falling')
      choice=null
      const time=Math.sqrt(2*drop/3900)*1000
      animate(time+110,t=>{
        // Gravity until the impact, followed by one short damped rebound.
        const ms=t*(time+110),rebound=(ms-time)/110
        const rest=ms<time?drop*(1-(ms/time)**2):Math.min(drop*.07,9)*4*rebound*(1-rebound)
        paint()
        paintBlock(p,p.x,base-rest)
      },()=>settle(p,keyboard))
    }
    function point(e){
      const r=zone.getBoundingClientRect()
      return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
    }
    function stopDrag(){
      if(!drag)return
      drag.b.classList.remove('moving')
      drag.ghost?.remove()
      drag=null
    }
    // A touch may be interrupted without delivering pointercancel. Keep
    // the selected block and the tower but discard the old drop location.
    window.addEventListener('resize',stopDrag)
    window.addEventListener('pagehide',stopDrag)
    document.addEventListener('visibilitychange',stopDrag)
    for(const b of buttons){
      b.onpointerdown=e=>{
        if(b.disabled||stage!=='ready'||drag||!e.isPrimary||e.button!==0)return
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        drag={b,id:e.pointerId,x:e.clientX,y:e.clientY}
      }
      b.onpointermove=e=>{
        if(e.pointerId!==drag?.id||drag.b!==b)return
        if(!drag.ghost){
          if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
          const p=b.piece
          choose(p)
          const ghost=bitmap(p.w,h)
          ghost.getContext('2d').drawImage(p.img,0,0,p.w,h)
          ghost.className='block-ghost'
          ghost.style.width=(p.w/W*zone.getBoundingClientRect().width)+'px'
          b.classList.add('moving')
          game.append(ghost)
          drag.ghost=ghost
        }
        const r=game.getBoundingClientRect()
        drag.ghost.style.left=e.clientX-r.left+'px'
        drag.ghost.style.top=e.clientY-r.top+'px'
      }
      b.onpointerup=e=>{
        if(e.pointerId!==drag?.id||drag.b!==b)return
        const moved=!!drag.ghost
        stopDrag()
        if(!moved){choose(b.piece);api.pop(false);api.say('再点一下金色的小框。');return}
        const {x,y}=point(e)
        if(x<0||x>W||y<0||y>H){api.say('把积木放到金框里吧！');return}
        place(x,y)
      }
      b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===drag?.id)stopDrag()}
      b.onclick=e=>{
        if(e.detail||drag||stage!=='ready')return
        choose(b.piece)
        api.say('再点一下金色的小框。')
        target.focus({preventScroll:true})
      }
    }
    target.onclick=e=>place(aim,top()-h*2,!e.detail)
    game.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||stage!=='ready'||drag)return
      e.preventDefault()
      if(e.target===target&&choice&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
        aim=clamp(aim+(e.key==='ArrowLeft'?-21:21),choice.w/2,W-choice.w/2)
        target.style.left=(aim-choice.w/2)/W*100+'%'
        target.classList.remove('is-hint')
      }else{
        const tray=buttons.filter(b=>!b.disabled)
        const index=tray.indexOf(e.target)
        const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
        tray[index<0?0:(index+step+tray.length)%tray.length].focus({preventScroll:true})
      }
    }
    zone.onclick=e=>{
      if(e.target!==zone||stage!=='ready'||drag)return
      const {x,y}=point(e)
      place(x,y)
    }
    api.hint(()=>{
      if(stage!=='ready'||drag)return
      choose(available()[0],true)
      api.say('看，金色的小框就是积木的家！','hint7')
    })
    api.progress(0,total)
    ready()
    api.say('先挑一块大积木，放到中间吧！','intro7')
    return ()=>{
      window.removeEventListener('resize',stopDrag)
      window.removeEventListener('pagehide',stopDrag)
      document.removeEventListener('visibilitychange',stopDrag)
      cancelAnimationFrame(frame)
      stopDrag()
    }
  }
})()
