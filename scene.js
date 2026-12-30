// The scene and all hit boxes share the illustration's 1448 × 1086 coordinates.
window.startIsland = function (image, canvas) {
  const g = canvas.getContext('2d', {alpha:false})
  const wheel = window.createWheel(image)
  const ride = window.createSeesaw(image)
  const book = window.createStorybook(image)
  const paw = new Path2D('M344 389 L370 374 C369 363 382 358 390 368 Q394 376 386 383 Q366 400 348 402 Z')
  const wood = new Path2D('M346 390 L370 373 Q369 359 388 362 L394 369 L394 382 L365 402 H348 Z')
  const cheek = new Path2D('M324 357 H368 L365 364 C373 371 354 388 341 391 L323 390 Z')
  const twinkles = [[142,429],[578,439],[934,467],[234,735],[782,288],[454,650],[890,337],[1336,791],[107,709],[1166,729]]
  const ripples = [[12,442,42],[29,398,27],[510,390,22],[934,426,34],[961,380,30],[1372,389,29],[1409,459,29],[139,971,40],[278,1005,32],[1021,1039,52],[1287,983,35],[1372,924,27],[490,1050,39],[890,1019,36]]
  function wave(t) {
    const beat=t%6.6
    if(beat>2.4)return
    const angle=-(Math.sin(beat*Math.PI/2.4)**2)*(.21-.18*Math.cos(beat*7.854))
    if (Math.abs(angle)<.008) return
    g.save()
    g.clip(wood)
    const grain=g.createLinearGradient(349,368,391,368)
    grain.addColorStop(0,'#8c3b13');grain.addColorStop(.41,'#b65c1a')
    grain.addColorStop(.42,'#733011');grain.addColorStop(.81,'#974514')
    grain.addColorStop(.82,'#e8ac4e');grain.addColorStop(1,'#ca7720')
    g.fillStyle=grain;g.fillRect(345,358,52,48)
    g.restore()
    g.save()
    g.translate(349,396);g.rotate(angle);g.translate(-349,-396)
    g.clip(paw)
    g.drawImage(image,340,354,56,52,340,354,56,52)
    g.restore()
    g.save()
    g.clip(cheek)
    g.drawImage(image,320,350,55,44,320,350,55,44)
    g.restore()
  }
  function glint(x,y,r) {
    if(r<=.05)return
    g.beginPath()
    g.moveTo(x,y-r);g.quadraticCurveTo(x+.6,y-.7,x+r*.85,y)
    g.quadraticCurveTo(x+.6,y+.7,x,y+r);g.quadraticCurveTo(x-.6,y+.7,x-r*.85,y)
    g.quadraticCurveTo(x-.6,y-.7,x,y-r);g.fill()
  }
  function sparkle(t) {
    g.save()
    g.lineCap='round';g.lineWidth=3;g.strokeStyle='#fff';g.fillStyle='white'
    ripples.forEach(([x,y,w],i)=>{
      const phase=t*1.65+i*60.3
      const dx=10*Math.sin(phase),dy=2*Math.sin(phase*1.5)
      g.globalAlpha=.12+.48*Math.pow(Math.cos(phase*.75),4)
      g.beginPath();g.moveTo(x+dx,y+dy)
      g.quadraticCurveTo(x+dx+w*.5,y+dy+3,x+dx+w,y+dy)
      g.stroke()
      g.globalAlpha *= 1.4
      glint(x+dx+w*.4,y+dy,5+3*Math.sin(phase))
    })
    g.globalAlpha=.9;g.shadowColor='#ffe585';g.shadowBlur=6
    twinkles.forEach(([x,y],i)=>glint(x,y,10*Math.max(0,Math.cos(t*2+i*12.08))**7))
    // Tiny wind-blown pollen, with softer, slower drift near the treetops.
    for(let i=0;i<12;i++){
      let f=(t/6.8+i*.384)%1
      g.globalAlpha=.62*Math.sin(f*Math.PI)
      g.beginPath()
      g.arc(70+(i*379)%1290+18*Math.sin(i*7+f*6),320+((i*103)%465)-100*f,2+i%3,0,Math.PI*2)
      g.fill()
    }
    g.restore()
  }
  let elapsed=0, last=0, id=0, enabled=false, painted=false
  function frame(now) {
    if(now-last>=1000/30-1){
      if(last)elapsed+=Math.min(.077,(now-last)/1000)
      last=now
      g.drawImage(image,0,0)
      if(!painted){painted=true;canvas.hidden=false}
      g.save(); wheel(g,elapsed); g.restore()
      g.save(); ride(g,elapsed); g.restore()
      book(g,elapsed)
      wave(elapsed)
      sparkle(elapsed)
    }
    id=requestAnimationFrame(frame)
  }
  return function update(play,paused) {
    if(id)cancelAnimationFrame(id)
    id=0;last=0
    if(enabled!==play){enabled=play;canvas.hidden=!play||!painted}
    if(play && !paused)id=requestAnimationFrame(frame)
    if(!play)canvas.hidden=true
  }
}
