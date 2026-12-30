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
  const design=window.initialShape(id)
  const [path,glints,top,main,base]=shapes[id]||design.paint
  const view=design?.view||'-5 -10 249 255'
  const letter=`<svg class="glyph jelly" viewBox="${view}" aria-hidden="true">
   <defs>
     <linearGradient id="bodyPaint" x1="0" y1="0" x2="30" y2="220" gradientUnits="userSpaceOnUse">
      <stop stop-color="${top}"/><stop offset=".54" stop-color="${main}"/><stop offset="1" stop-color="${base}"/>
     </linearGradient>
     <filter id="softGloss" filterUnits="userSpaceOnUse" x="-55" y="-55" width="510" height="405"><feGaussianBlur stdDeviation="4"/></filter>
     <path id="shape" d="${path}"/>
   </defs>
   <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <use href="#shape" stroke="${base}" stroke-width="46" transform="translate(0 5)"/>
    <use href="#shape" stroke="${main}" stroke-width="46"/>
    <use href="#shape" stroke="url(#bodyPaint)" stroke-width="43" transform="translate(0 -2)"/>
    <use href="#shape" stroke="${main}" stroke-width="29" filter="url(#softGloss)" transform="translate(-2 -2)"/>
    <use href="#shape" stroke="${top}" stroke-width="17" filter="url(#softGloss)" opacity=".95" transform="translate(-6 -9)"/>
    <path d="${glints}" stroke="white" stroke-width="7" opacity=".7" filter="url(#softGloss)"/>
    <path d="${glints}" stroke="white" stroke-width="4" opacity=".8"/>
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
