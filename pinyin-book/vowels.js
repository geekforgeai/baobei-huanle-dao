'use strict'
// Paths keep the dot of i and the pair of dots on ü independent of device fonts.
window.lessonArt=function(id,glyph,cue,twinkle){
  const stem='M56 87V166C56 218 134 221 178 176 M178 87V203'
  const shapes={
    o:['M117 62C24 62 19 207 116 207C211 207 212 62 117 62Z','M57 105Q70 71 106 69','#ff9933','#ea4902','#ba2900'],
    e:['M55 131H184C183 39 49 41 48 132C46 205 122 229 176 183','M60 99Q81 62 117 67','#3bc4ff','#088af5','#0050bd'],
    i:['M119 101V205 M119 35v1','M109 32l2 -4M110 102v26','#ff7787','#f73662','#cd1332'],
    u:[stem,'M48 84v39M170 84v25','#b688ff','#8c43fa','#5720b5'],
    v:[stem+' M75 22v1 M157 22v1','M67 18l2 -3M149 18l2 -3M48 88v35M170 88v24','#37dfb9','#08b599','#00866a']
  }
  // Position both letters on one baseline. Keep each i and ü dot separate
  // from its stem, even on a device with a different default font.
  const paired={ei:0,ui:1,ao:4,ou:2,iu:3,ie:4,ve:0,er:2}
  function pair(){
    let x=34
    const strokes=[],lights=[]
    for(const c of id){
      const [outline,glow,w]={
        a:['M122 100C78 44 0 79 0 139S80 233 122 175M122 75V208','M7 112Q18 68 69 67M113 73v19',122],
        o:['M64 71C-21 71 -21 208 64 208C149 208 149 71 64 71Z','M7 115Q18 72 63 70',128],
        i:['M0 98V208M0 25v1','M-9 21l2 -4M-9 98v26',0],
        u:['M0 77V163C0 217 78 225 122 180M122 77V208','M-8 76v33M113 76v22',122],
        v:['M0 77V163C0 217 78 225 122 180M122 77V208M22 5v1M100 5v1','M-8 76v33M113 76v22M13 1l2 -4M91 1l2 -4',122],
        e:['M8 135H128C127 44 0 49 0 139C0 205 66 227 122 186','M5 112Q22 69 66 70',128],
        r:['M0 75V208M0 133Q25 70 94 75','M-8 74v25M22 94Q52 69 83 68',94]
      }[c]
      const draw=d=>'<path transform="translate('+x+' 0)" d="'+d+'"/>'
      strokes.push(draw(outline));lights.push(draw(glow))
      x+=w+80
    }
    const ink=[shapes.e,shapes.i,shapes.u,shapes.o,shapes.v][paired[id]]
    return {pair:true,paint:[strokes.join(''),lights.join(''),...ink.slice(2)],view:'0 -28 '+(x-12)+' 285'}
  }
  const design=paired[id]===undefined?window.initialShape(id):pair()
  const [path,glints,top,main,base]=shapes[id]||design.paint
  const view=design?.view||'-5 -10 249 255'
  const paint=d=>design?.pair?d:'<path d="'+d+'"/>'
  const letter=`<svg class="glyph jelly" viewBox="${view}" aria-hidden="true">
   <defs>
     <linearGradient id="bodyPaint" x1="0" y1="0" x2="30" y2="220" gradientUnits="userSpaceOnUse">
      <stop stop-color="${top}"/><stop offset=".54" stop-color="${main}"/><stop offset="1" stop-color="${base}"/>
     </linearGradient>
     <filter id="softGloss" filterUnits="userSpaceOnUse" x="-55" y="-55" width="510" height="405"><feGaussianBlur stdDeviation="4"/></filter>
     <g id="shape">${paint(path)}</g>
   </defs>
   <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <use href="#shape" stroke="${base}" stroke-width="46" transform="translate(0 5)"/>
    <use href="#shape" stroke="${main}" stroke-width="46"/>
    <use href="#shape" stroke="url(#bodyPaint)" stroke-width="43" transform="translate(0 -2)"/>
    <use href="#shape" stroke="${main}" stroke-width="29" filter="url(#softGloss)" transform="translate(-2 -2)"/>
    <use href="#shape" stroke="${top}" stroke-width="17" filter="url(#softGloss)" opacity=".95" transform="translate(-6 -9)"/>
    <g stroke="white" stroke-width="7" opacity=".7" filter="url(#softGloss)">${paint(glints)}</g>
    <g stroke="white" stroke-width="4" opacity=".8">${paint(glints)}</g>
   </g>
  </svg>`
  return `<div class="companions for-${id}">
    <span class="halo"></span>
    <button class="hero" aria-label="听 ${glyph} 的发音">
      <span class="shade"></span>${letter}
      ${twinkle(5,177,22)}${twinkle(231,51,18)}${twinkle(213,255,20)}
    </button>
    <button class="cue" aria-label="听例词，${cue}">
      <span class="shade"></span>${id==='q'?'<span class="seven-balls" aria-hidden="true">'+'<i></i>'.repeat(7)+'</span>':'<i aria-hidden="true" class="toy character"></i>'}
      <span class="cue-label"><svg width="23" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M2 8H6L13 3V21L6 16H2Z"/><path d="M16 8Q21 12 16 16M19 4Q27 12 19 20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>${cue}</span>
      ${twinkle(252,47,21)}
    </button>
  </div>`
}
