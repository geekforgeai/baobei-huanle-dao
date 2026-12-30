'use strict'
;(() => {
  // Paint the toy models once per race. All screen positions derive from the
  // same road projection, including the hit zones for children's fingers.
  const PI=Math.PI, TAU=2*PI
  const clamp=(value,low,high)=>Math.max(low,Math.min(high,value))
  const randomItem=items=>items[Math.floor(Math.random()*items.length)]
  const makeCanvas=(w,h)=>{
    const canvas=document.createElement('canvas')
    canvas.width=w
    canvas.height=h
    return canvas
  }
  function paint(c,color){
    c.fillStyle=color
    c.fill()
  }
  function ellipse(c,x,y,w,h,color,rotation=0){
    c.beginPath()
    c.ellipse(x,y,w,h,rotation,0,TAU)
    paint(c,color)
  }
  function stripe(c,x,y,x2,y2,...colors){
    const g=c.createLinearGradient(x,y,x2,y2)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function glow(c,x,y,r,...colors){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function box(c,x,y,w,h,r,color){
    c.beginPath()
    r=Math.min(r,w/2,h/2)
    c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r)
    c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r)
    c.arcTo(x,y,x+w,y,r)
    c.closePath()
    paint(c,color)
  }
  function plate(c,path,color){
    c.fillStyle=color
    c.fill(new Path2D(path))
  }
  function star(c,x,y,size){
    const points=[]
    for(let i=0;i<10;i++){
      const a=(.2*i-.5)*PI, r=size*(i%2?.56:1)
      points.push([Math.cos(a)*r,Math.sin(a)*r])
    }
    c.save()
    c.translate(x,y)
    const body=new Path2D()
    body.moveTo((points[9][0]+points[0][0])/2,(points[9][1]+points[0][1])/2)
    points.forEach(([px,py],i)=>{
      const [nx,ny]=points[(i+1)%10]
      body.arcTo(px,py,nx,ny,(i%2?.09:.16)*size)
      body.lineTo((px+nx)/2,(py+ny)/2)
    })
    body.closePath()
    c.lineWidth=.11*size
    c.strokeStyle='#fffcec'
    c.stroke(body)
    c.fillStyle='#e88808';c.fill(body)
    c.translate(0,-size*.095)
    c.fillStyle=glow(c,-.34*size,-.56*size,1.4*size,'#fffbd3','#ffed3b','#ffad06')
    c.fill(body)
    c.scale(.72,.72)
    c.fillStyle=stripe(c,0,-size,0,size,'#fff79e','#ffdd0b','#ff8b00')
    c.fill(body)
    ellipse(c,-.17*size,-.33*size,.12*size,.22*size,'#fffbe2',.6)
    c.restore()
  }
  const cars=[
    {name:'樱桃小跑车',hi:'#ffad87',base:'#f33936',lo:'#9e1130'},
    {name:'蓝莓拉力车',hi:'#96f4ff',base:'#1699f8',lo:'#1e469c'},
    {name:'兔耳小轿车',hi:'#ffd7ee',base:'#fd74b2',lo:'#c02b74'},
    {name:'蜜糖小巴士',hi:'#fff6a1',base:'#ffba14',lo:'#d66305'}
  ]
  function carModel(id) {
    const {hi,base,lo}=cars[id],bus=id===3
    const canvas=makeCanvas(420,396),c=canvas.getContext('2d')
    c.scale(2,2)
    c.translate(105,0)
    const dark='#272840'
    const tire=stripe(c,0,119,0,186,'#151629','#46445a','#191729')
    const chrome=stripe(c,0,156,0,178,'white','#c8e4ef','#7d96b5')
    const body=stripe(c,0,105,0,178,hi,base,base,lo)
    const roof=bus?25:54
    for(const dir of [-1,1]){
      c.save(); c.scale(dir,1)
      box(c,54,109,34,79,12,tire)
      for(let j=0;j<9;j++)box(c,57,137+5*j,27,2,1,'#16162490')
      box(c,59,100,37,8,4,lo)
      box(c,76,87,25,20,8,stripe(c,0,86,0,106,hi,base,lo))
      box(c,81,91,15,4,2,'#fff6cc9c')
      if(id===2){
        c.save(); c.translate(36,36);c.rotate(.33)
        ellipse(c,0,0,14,33,'#ce5281')
        ellipse(c,0,-2,13,32,'#fff7f0')
        ellipse(c,0,-1,7,24,'#ffa8b3')
        c.restore()
      }
      c.restore()
    }
    box(c,-72,121,144,55,17,dark)
    box(c,-70,roof,140,125-roof,30,stripe(c,0,roof,0,roof+30,hi,base,lo))
    box(c,-62,roof+9,124,115-roof,25,dark)
    box(c,-57,roof+14,114,104-roof,21,stripe(c,0,roof+10,0,116,'#baf4f7','#65bce3','#2773b0','#24477f'))
    plate(c,'M-47 '+(roof+32)+' Q-42 '+(roof+17)+' -22 '+(roof+17)+' L1 '+(roof+17)+' L-45 103 Q-51 103 -50 85 Z','#ffffff60')
    plate(c,'M-26 105 L15 '+(roof+18)+' H29 L-9 105 Z','#ffffff47')
    if(bus)box(c,-3,36,6,80,2,dark)
    box(c,-42,roof+2,84,4,2,'#fffcdbaf')
    box(c,-89,107,178,64,23,body)
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1)
      ellipse(c,68,119,13,3,'#fffbd79f',.24)
      box(c,45,125,35,23,9,lo)
      box(c,48,127,29,17,8,'#fffbd7')
      box(c,50,129,25,13,6,stripe(c,0,129,0,142,'#ffc571','#fc520c','#da1525'))
      box(c,54,130,15,4,2,'#fff8cf')
      c.restore()
    }
    if(id===0||id===1){
      box(c,-14,107,11,48,1,'#fff4df')
      box(c,3,107,11,48,1,'#fff4df')
    }
    if(id===1){
      for(const x of [-43,32]) box(c,x,97,11,22,3,lo)
      box(c,-80,88,160,13,5,stripe(c,0,88,0,101,hi,base,lo))
    }
    if(id===2) ellipse(c,0,133,19,19,glow(c,-6,125,26,'#fff','#fff3dd','#eaa187'))
    else{
      box(c,-24,120,48,28,8,lo)
      box(c,-21,122,42,22,6,'#fffde6')
      star(c,0,134,11)
    }
    box(c,-83,154,166,19,9,lo)
    box(c,-81,155,162,15,7,chrome)
    for(const x of [-62,49])box(c,x,154,13,19,4,dark)
    return canvas
  }
  function coneModel(){
    const canvas=makeCanvas(180,180),c=canvas.getContext('2d')
    c.scale(2,2)
    box(c,5,67,80,18,7,'#b4450d')
    box(c,5,61,80,18,8,stripe(c,4,68,85,68,'#ff8a2e','#ffb44d','#f56814'))
    c.beginPath()
    c.moveTo(19,66);c.lineTo(38,10);c.quadraticCurveTo(45,1,52,10)
    c.lineTo(71,66);c.quadraticCurveTo(45,78,19,66)
    paint(c,stripe(c,20,0,69,0,'#eb4b10','#ffb13e','#ff761d','#dc3908'))
    c.clip()
    for(const y of [18,42])plate(c,'M14 '+y+' q31 10 62 0 v12 q-31 12 -62 0Z',stripe(c,20,0,68,0,'#ccd4d9','white','#ffead7'))
    return canvas
  }
  function treeModel(type){
    const canvas=makeCanvas(240,320),c=canvas.getContext('2d')
    c.scale(2,2)
    box(c,51,89,18,65,8,stripe(c,50,0,70,0,'#ac5422','#e59540','#8d471d'))
    const tint=type?['#e3fc77','#94d42f','#438d1f']:['#bcea62','#69c331','#23843a']
    for(const [x,y,r] of [[74,83,39],[39,78,36],[60,43,36],[56,76,37]]){
      ellipse(c,x,y,r,r,glow(c,x-.35*r,y-.5*r,1.45*r,...tint))
    }
    if(type){
      for(const [x,y] of [[58,37],[87,73],[37,84]]){
        ellipse(c,x,y,8,8,glow(c,x-3,y-3,11,'#fff7a4','#ff7750','#dd2c1b'))
      }
    }
    return canvas
  }
  function countryside(w,h,horizon,pixel) {
    const canvas=makeCanvas(Math.round(w*pixel),Math.round(h*pixel))
    const c=canvas.getContext('2d')
    c.scale(pixel,pixel)
    c.fillStyle=stripe(c,0,0,0,horizon,'#4dbef7','#9beaff','#fffbcd')
    c.fillRect(0,0,w,horizon)
    const unit=Math.min(w,h)
    for(const [fraction,altitude] of [[.17,.45],[.67,.36],[.83,.62]]){
      const x=w*fraction,y=altitude*horizon,r=unit*.035
      ellipse(c,x,y,r*2.3,r*.75,'#f6feff')
      ellipse(c,x-r*.3,y-.4*r,r*1.1,r*1.1,'#fff')
      ellipse(c,x+r*.85,y-.2*r,r*.8,r*.8,'#fff')
    }
    for(let row=0;row<2;row++){
      const palette=row?['#c5ed59','#69bd42']:['#6fd8b9','#37afb3']
      const r=unit*(row?.29:.24)
      for(let i=-1;i<=Math.ceil(w/(1.25*r));i++){
        const x=r*i*1.25+(row?.51:0)*r
        const y=horizon+(.06+row*.12)*r
        const height=r*(.39+.18*Math.sin(i*4.62+row))
        ellipse(c,x,y,r,height,glow(c,x-r*.27,y-height,.92*r,...palette))
      }
    }
    const grass=stripe(c,0,horizon,0,h,'#b3ed4b','#9bd937','#75c623')
    c.fillStyle=grass
    c.fillRect(0,horizon,w,h-horizon)
    // A white windmill on the far hill.
    const rise=Math.min(horizon*.64,w*.15)
    const x=w*.774,y=horizon+.008*h
    c.save()
    c.translate(x,y);c.scale(rise/100,rise/100)
    ellipse(c,4,0,43,5,'#187a4b55')
    plate(c,'M-28 0 L-18 -63 H18 L28 0 Z',stripe(c,-23,0,30,0,'#fffaf3','#ffe2b1','#ddb67d'))
    plate(c,'M-29 -60 Q1 -113 29 -60 Z','#ed5343')
    box(c,-7,-22,14,22,5,'#81351e')
    c.translate(0,-57);c.rotate(.47)
    for(let i=0;i<4;i++){
      box(c,-2,-53,4,55,2,'#ab5b38')
      box(c,-3,-52,11,36,2,'#fffcf1')
      box(c,-3,-52,11,6,2,'#ff7153')
      c.rotate(PI/2)
    }
    ellipse(c,0,0,7,7,'#f9aa20');c.restore()
    return canvas
  }
  const storageKey='happy-island.race.v1'
  let garage={unlocked:[0],car:0}
  function readGarage(){
    try{
      const data=JSON.parse(localStorage.getItem(storageKey))
      if(!Array.isArray(data?.unlocked))return
      const unlocked=cars.map((_,i)=>i).filter(i=>!i||data.unlocked.includes(i))
      garage={unlocked,car:unlocked.includes(data.car)?data.car:0}
    }catch{/* A private browser may only keep the garage while the page is open. */}
  }
  function saveGarage(){
    try{localStorage.setItem(storageKey,JSON.stringify(garage))}catch{}
  }

  // A failed storage write must not replace newly unlocked cars on replay.
  readGarage()
  window.islandGames[6]=function playRace(api){
    const level=api.level,total=[3,5,7][level]
    const game=document.createElement('div')
    game.className='race-game'
    const arrow='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 32L35 10V23H56V41H35V54Z" fill="white" stroke="white" stroke-width="6" stroke-linejoin="round"/></svg>'
    const play='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5L26 16L9 27Z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>'
    const stop='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 7V25M22 7V25" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>'
    game.innerHTML='<canvas class="race-track" aria-label="三条车道，轻点或左右滑动换道"></canvas>'+
      '<button class="race-car"><canvas width="100" height="94" aria-hidden="true"></canvas><span></span></button>'+
      '<button class="race-pause" aria-label="暂停" aria-pressed="false">'+stop+'</button>'+
      '<button class="race-left" aria-label="向左">'+arrow+'</button>'+
      '<button class="race-right" aria-label="向右">'+arrow+'</button>'+
      '<button class="race-resume" hidden>'+play+'继续开车</button>'
    api.root.append(game)
    const find=s=>game.querySelector('.race-'+s)
    const track=find('track'),pause=find('pause'),resume=find('resume'),change=find('car')
    const left=find('left'),right=find('right')
    const c=track.getContext('2d',{alpha:false})
    const models=cars.map((_,i)=>carModel(i))
    const cone=coneModel(),trees=[treeModel(0),treeModel(1)]
    const token=makeCanvas(220,220)
    const raw=token.getContext('2d')
    ellipse(raw,110,110,110,110,glow(raw,110,110,110,'#ffffdb','#ffec6999','#ffe92200'))
    star(raw,110,116,90)

    let w,h,horizon,half,baseY,carWidth,scene,portrait,stopLine
    let lane=1,steer=1,target=1,barrier,score=0,rounds=0
    let progress=0,distance=0,flash=0,bump=0
    let frame=0,previous=0,disposed=false,paused=false,done=false,guided=false,waiting=false
    let start=null
    const moving=api.motion()
    const instructions='点左右箭头，开着小车去接星星吧！'
    function syncGarage() {
      game.dataset.car=garage.car
      game.dataset.unlocked=garage.unlocked.length
      change.setAttribute('aria-label',cars[garage.car].name+'，换车，已解锁'+garage.unlocked.length+'辆')
      const ctx=change.querySelector('canvas').getContext('2d')
      ctx.clearRect(0,0,100,94)
      ctx.drawImage(models[garage.car],0,0,100,94)
      change.querySelector('span').textContent='换车 '+garage.unlocked.length+'/4'
    }
    function newStretch() {
      const available=[0,1,2].filter(n=>n!==target && n!==lane)
      target=randomItem(available)
      barrier=randomItem([0,1,2].filter(n=>n!==target))
      game.dataset.lane=lane
      game.dataset.target=target
      game.dataset.cone=barrier
      game.dataset.paused='false'
      game.classList.remove('is-guided')
      progress=0;guided=false;waiting=false
    }
    // z is perspective depth measured down the screen from the horizon.
    const roadCenter=z=>.5*w+Math.pow(1-z,2)*Math.sin(distance*.96+.35)*Math.min(half*.36,w*.13)
    const roadRadius=z=>half*(.13+.87*z)
    const laneX=(z,n)=>roadCenter(z)+(n-1)*roadRadius(z)*2/3
    const ground=z=>horizon+z*(h-horizon)
    function band(a,b,lo,hi,color) {
      c.beginPath()
      const steps=Math.max(1,Math.ceil((b-a)*28))
      for(let i=0;i<=steps;i++) {
        const z=a+(b-a)*i/steps
        c.lineTo(roadCenter(z)+roadRadius(z)*lo,ground(z))
      }
      for(let i=steps;i>=0;i--){
        const z=a+(b-a)*i/steps
        c.lineTo(roadCenter(z)+roadRadius(z)*hi,ground(z))
      }
      c.closePath()
      paint(c,color)
    }
    function landscape() {
      c.drawImage(scene,0,0,w,h)
      const phase=distance%1
      for(let i=-1;i<7;i++){
        const a=Math.max(0,(i+phase)/7),b=(i+phase+.46)/7
        if(b>0){
          c.fillStyle='#d5fc6442'
          c.fillRect(0,ground(a*a),w,(b*b-a*a)*(h-horizon))
        }
      }
      band(0,1,-1.14,1.14,'#679e26')
      band(0,1,-1.1,1.1,'#fff3cc')
      band(0,1,-1,1,stripe(c,0,horizon,0,h,'#9eafc2','#818fab','#596a8b'))
      if(guided||waiting) {
        const middle=(target-1)*2/3
        band(0,1,middle-.303,middle+.303,'#fff6a77d')
      }
      for(let i=-1;i<8;i++){
        const a=Math.max(0,(i+phase)/8),b=Math.max(0,(i+phase+.48)/8)
        for(const side of [-1,1]){
          band(a*a,b*b,side,side*1.1,'#fa5948')
          band(a*a,b*b,side*.318,side*.349,'#fffcde')
        }
      }
      for(const side of [-1,1]){
        band(0,1,side*.971,side*.994,'#fffde8')
        // Passing fence rails, posts, apple trees, and flower patches.
        band(0,1,side*1.24,side*1.28,'#bb7040')
        band(0,1,side*1.26,side*1.30,'#fff7e0')
        for(let i=0;i<8;i++){
          const z=((i+phase)/8)**2
          const unit=roadRadius(z)
          const y=ground(z),x=roadCenter(z)+side*unit*1.21
          const height=unit*.135
          ellipse(c,x+height*.35,y,.66*height,.14*height,'#276c194d')
          box(c,x-height*.17,y-height,.36*height,height,.1*height,'#dfb577')
          box(c,x-height*.17,y-height,.26*height,height*.94,.1*height,'#fffbe6')
        }
      }
      for(let i=0;i<10;i++){
        const side=i%2?1:-1
        const frac=(i+distance/3.8)%10
        const z=(frac/10)**2
        const unit=roadRadius(z),x=roadCenter(z)+side*unit*1.67,y=ground(z)
        const scale=unit*(.49+.15*Math.sin(i*1.8))
        if(x+scale<0||x-scale>w)continue
        ellipse(c,x+.15*scale,y,.45*scale,.108*scale,'#307c2991')
        c.drawImage(trees[i%3?1:0],x-.41*scale,y-1.028*scale,.82*scale,1.08*scale)
        const dot=scale*.049
        for(let j=0;j<3;j++){
          const fx=x-side*(.16+j*.086)*scale, fy=y+Math.sin(i+j)*dot
          ellipse(c,fx,fy,dot,dot,j===0?'#ff9a99':'white')
          ellipse(c,fx,fy,dot*.45,dot*.45,'#f8ad0e')
        }
      }
    }
    function draw() {
      landscape()
      const carDepth=(baseY-horizon)/(h-horizon)
      const carX=laneX(carDepth,steer)
      const z=.12+progress*(stopLine-.12)
      const starX=laneX(z,target), y=ground(z), unit=roadRadius(z)
      const radius=unit*.34
      const coneX=laneX(z,barrier)
      if(!done){
        ellipse(c,coneX,y,.17*unit,.041*unit,'#1f285665')
        c.drawImage(cone,coneX-unit*.19,y-unit*.35,.38*unit,.38*unit)
        const bob=moving?Math.sin(distance*6)*.03*unit:0
        ellipse(c,starX,y,.22*unit,.05*unit,'#1f28565c')
        c.drawImage(token,starX-radius,y-1.75*radius+bob,radius*2,radius*2)
        if(guided||waiting){
          c.beginPath()
          c.arc(starX,y-radius*.73+bob,radius*.92,0,TAU)
          c.strokeStyle='#fffbab'
          c.lineWidth=Math.max(2,unit*.022)
          c.stroke()
        }
      }
      const size=carWidth,height=size*396/420
      const lift=moving?Math.sin(distance*14)*.007*height:0
      ellipse(c,carX,baseY-size*.027,size*.55,size*.115,'#1d223a61')
      ellipse(c,carX,baseY-size*.03,size*.41,size*.079,'#15152b77')
      c.save()
      c.translate(carX,baseY-height*.48+lift)
      c.rotate(moving?clamp((lane-steer)*.15,-.15,.15)+Math.sin(bump*TAU)*.085:0)
      c.drawImage(models[garage.car],-size*.5,-height*.475,size,height)
      c.restore()
      if(moving&&flash>0){
        for(let i=0;i<8;i++){
          const r=(1-flash*.56)*size*.82, a=i*TAU/8
          star(c,carX+Math.cos(a)*r,baseY-height*.61+Math.sin(a)*r,size*.123*flash)
        }
      }
    }
    function size(){
      const rect=track.getBoundingClientRect()
      // Discard a touch that started with a different lane layout.
      if(w!==rect.width||h!==rect.height)start=null
      w=rect.width;h=rect.height
      if(w<1||h<1)return
      const pixel=Math.min(devicePixelRatio||1,2,2100/w,1750/h)
      track.width=Math.round(w*pixel)
      track.height=Math.round(h*pixel)
      c.setTransform(track.width/w,0,0,track.height/h,0,0)
      portrait=w<h
      horizon=.228*h
      half=Math.min(w*(portrait?.62:.502),h*.755)
      baseY=w<1.72*h?.772*h:.934*h
      carWidth=Math.min(half*.48,h*.33,portrait?.231*w:.257*w)
      stopLine=(baseY-.71*carWidth-horizon)/(h-horizon)
      scene=countryside(w,h,horizon,pixel)
      draw()
    }
    function collect(){
      if(lane!==target){
        if(level===0||guided) {
          progress=1
          if(!waiting)api.say('星星等着你呢！点亮起的车道。')
          waiting=true
          return
        }
        const hit=lane===barrier
        if(hit)bump=1
        api.say(hit?'慢一点，绕开小路锥！':'没关系，再接一颗！')
        newStretch()
      }else{
        flash=1
        score++
        api.progress(score,total)
        api.pop(true)
        if(score===total){
          done=true
          const unlocked=!garage.unlocked.includes(level+1)
          if(unlocked){
            garage.unlocked.push(level+1)
            garage.car=level+1
            saveGarage()
            syncGarage()
          }
          const message=unlocked?'解锁了'+cars[level+1].name+'！':'收集了 '+score+' 颗星星！'
          api.say(message)
          api.later(()=>api.win(message),800)
        }else{
          api.say('接到啦！还差 '+(total-score)+' 颗。')
          newStretch()
        }
      }
      rounds++
    }
    function animate(time){
      frame=0
      if(disposed||paused||document.hidden||w<1||h<1)return
      const dt=Math.min(.075,Math.max(0,(time-(previous||time))/1000))
      previous=time
      const step=dt/(rounds?[2.8,2.2,1.75][level]:3.3)
      steer=moving?steer+(lane-steer)*(1-Math.exp(-dt*18)):lane
      if(Math.abs(lane-steer)<.007)steer=lane
      flash=Math.max(0,flash-dt*1.8)
      bump=Math.max(0,bump-dt*2)
      if(!done){
        if(!waiting){
          const move=step*(bump?.34:1)
          if(moving)distance+=move*3
          progress=Math.min(1,progress+move)
        }
        if(progress>=1 && (lane!==target || Math.abs(steer-lane)<.15))collect()
      }
      draw()
      if(done ? moving&&flash>0 : !waiting||steer!==lane||flash>0) schedule()
    }
    function schedule(){
      if(!frame&&!disposed&&!paused&&!document.hidden)frame=requestAnimationFrame(animate)
    }
    function choose(next){
      if(paused||disposed||done)return
      lane=clamp(next,0,2)
      game.dataset.lane=lane
      if(!frame)previous=0
      schedule()
    }
    function setPause(value) {
      if(done||disposed||paused===value)return
      paused=value
      start=null
      game.dataset.paused=String(paused)
      pause.innerHTML=paused?play:stop
      pause.setAttribute('aria-label',paused?'继续':'暂停')
      pause.setAttribute('aria-pressed',String(paused))
      resume.hidden=!paused
      left.disabled=right.disabled=paused
      if(paused){
        cancelAnimationFrame(frame)
        frame=previous=0
        api.quiet()
        api.say('休息一下，点继续再出发。')
      }else{
        api.say(instructions)
        schedule()
      }
    }
    function key(e){
      if(disposed||done||e.altKey||e.ctrlKey||e.metaKey)return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        if(!e.repeat) choose(lane+(e.key==='ArrowLeft'?-1:1))
      }else if(e.code==='Space'&&(!e.target.closest('button')||e.target.id==='leaveGame')){
        e.preventDefault()
        if(!e.repeat)setPause(!paused)
      }
    }
    function hide(){if(document.hidden)setPause(true)}
    function suspend(){setPause(true)}
    pause.onclick=()=>setPause(!paused)
    resume.onclick=()=>setPause(false)
    left.onclick=()=>choose(lane-1)
    right.onclick=()=>choose(lane+1)
    change.onclick=()=>{
      if(done||disposed)return
      const ids=garage.unlocked
      if(ids.length===1){api.say('集齐星星，就能解锁新车！');return}
      garage.car=ids[(ids.indexOf(garage.car)+1)%ids.length]
      saveGarage()
      syncGarage()
      draw()
      api.pop(false)
      api.say('换上'+cars[garage.car].name+'啦！')
    }
    track.onpointerdown=e=>{
      if(paused||done||start||e.button!==0)return
      track.setPointerCapture(e.pointerId)
      start={id:e.pointerId,x:e.clientX,y:e.clientY}
    }
    track.onlostpointercapture=track.onpointercancel=e=>{if(start?.id===e.pointerId)start=null}
    track.onpointerup=e=>{
      if(start?.id!==e.pointerId)return
      const dx=e.clientX-start.x,dy=e.clientY-start.y
      start=null
      if(Math.abs(dx)>Math.max(18,Math.min(42,w*.045))&&Math.abs(dx)>Math.abs(dy)*.6){
        choose(lane+Math.sign(dx))
        return
      }
      if(Math.abs(dy)>35)return
      const rect=track.getBoundingClientRect()
      const z=clamp((e.clientY-rect.top-horizon)/(h-horizon),0,1)
      choose(1+Math.round((e.clientX-rect.left-roadCenter(z))/(roadRadius(z)*2/3)))
    }
    api.hint(()=>{
      if(done)return
      guided=true
      game.classList.add('is-guided')
      draw()
      api.say('顺着发光的车道，去接星星吧！','hint6')
    })
    api.progress(0,total)
    syncGarage()
    newStretch()
    size()
    const resize=new ResizeObserver(()=>{if(!disposed){size();if(!done)schedule()}})
    resize.observe(track)
    document.addEventListener('keydown',key)
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',suspend)
    api.say(instructions,'intro6')
    schedule()
    return ()=>{
      disposed=true
      cancelAnimationFrame(frame)
      resize.disconnect()
      document.removeEventListener('keydown',key)
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',suspend)
      start=null
    }
  }
})()
