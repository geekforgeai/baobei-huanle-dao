// The scene and all hit boxes share the illustration's 1672 × 941 coordinates.
window.startIsland = function (image, canvas) {
  const g = canvas.getContext('2d', {alpha:false})
  const wheel = window.createWheel(image)
  const ride = window.createSeesaw(image)
  const paw = new Path2D('M398 297 Q411 292 425 280 L425 271 Q425 262 434 268 Q441 258 445 265 Q452 262 452 271 Q457 276 451 282 Q447 287 441 288 Q420 308 401 308 Z')
  const wood = new Path2D('M396 296 L425 279 Q423 260 454 260 L454 288 L442 290 L421 309 L395 309Z')
  const rail = new Path2D('M385 309 L456 307 L456 317 L385 318Z')
  const twinkles = [[158,351],[682,358],[1054,307],[524,549],[956,183],[221,647],[1037,537],[1457,790],[80,665],[1166,636]]
  const ripples = [[23,435,42],[126,356,34],[71,286,25],[573,319,30],[510,380,24],[1124,329,34],[1090,299,23],[1570,307,28],[1638,395,29],[143,898,40],[336,911,32],[1179,914,52],[1487,877,35],[1625,799,27],[576,917,39],[1052,921,36]]
  function part(path, dx,dy,angle) {
    g.save()
    g.translate(dx,dy); g.rotate(angle); g.translate(-dx,-dy)
    g.clip(path)
    g.drawImage(image, 378,248,90,80,378,248,90,80)
    g.restore()
  }
  function wave(t) {
    const beat = t%6.6
    if (beat>2.4) return
    const k = Math.sin((beat/2.4)*Math.PI)
    const angle = -k*k*(.28-.24*Math.cos(beat*7.854))
    if (Math.abs(angle)<.008) return
    g.save()
    g.clip(wood)
    const grain = g.createLinearGradient(418,270,450,273)
    grain.addColorStop(0,'#8f4613'); grain.addColorStop(.68,'#bb681d'); grain.addColorStop(.72,'#91440c'); grain.addColorStop(.77,'#db8c32'); grain.addColorStop(1,'#9d4e0b')
    g.fillStyle=grain;g.fillRect(396,260,66,50)
    g.restore()
    part(paw,401,302,angle)
    g.save()
    g.beginPath();g.moveTo(398,295);g.quadraticCurveTo(417,291,424,271);g.lineTo(424,241);g.lineTo(328,241);g.lineTo(328,295);g.closePath()
    g.clip();g.drawImage(image,328,241,96,55,328,241,96,55)
    g.restore()
    part(rail,0,0,0)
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
      g.arc(70+(i*379)%1470+18*Math.sin(i*7+f*6),320+((i*103)%465)-100*f,2+i%3,0,Math.PI*2)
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
