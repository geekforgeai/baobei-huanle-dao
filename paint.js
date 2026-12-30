'use strict'
;(() => {
  const W=1200,H=900
  const themes=['花园小兔','喷水的小鲸鱼','星空小火箭','自由画纸']
  const palette=[
    ['草莓红','#f44960'],['橘子橙','#ff8a37'],['柠檬黄','#ffd734'],
    ['嫩草绿','#91da40'],['松叶绿','#21b96a'],['薄荷青','#16ced4'],
    ['天空蓝','#4098ff'],['葡萄紫','#9562eb'],['桃花粉','#ff89c5'],
    ['小熊棕','#ad633b'],['墨蓝','#263657'],['雪白','#ffffff']
  ]
  const animals=['熊猫','狐狸','兔子','小鸡','大象','狮子','小猪','青蛙','小熊','长颈鹿','奶牛','小猫']

  // Each page is drawn at export resolution. Closed shapes double as coloring regions.
  function outline(c,theme){
    const ink='#354164', paper='#ffffff', rose='#ffafbc'
    c.save()
    c.fillStyle=paper
    c.fillRect(0,0,W,H)
    if(theme===3){c.restore();return}
    c.scale(2,2)
    c.lineCap=c.lineJoin='round'
    function shape(path,fill=paper,size=5,col=ink){
      if(typeof path==='string')path=new Path2D(path)
      if(fill){c.fillStyle=fill;c.fill(path)}
      if(size){c.strokeStyle=col;c.lineWidth=size;c.stroke(path)}
    }
    function oval(x,y,rx,ry=rx,fill=paper,size=5,rot=0){
      const p=new Path2D()
      p.ellipse(x,y,rx,ry,rot,0,Math.PI*2)
      shape(p,fill,size)
    }
    function sparkle(x,y,r,fill='#ffdf5d'){
      c.save();c.translate(x,y);c.scale(r/20,r/20)
      shape('M0 -23 Q3 -4 19 0 Q3 4 0 23 Q-3 4 -19 0 Q-3 -4 0 -23Z',fill,3.4)
      c.restore()
    }
    function star(x,y,r,fill=paper){
      const p=new Path2D()
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2, s=r*(i%2?.54:1)
        p.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)
      }
      p.closePath()
      shape(p,fill,4.3)
    }
    function eye(x,y,r){
      oval(x,y,r,1.12*r,ink,0)
      oval(x-r*.29,y-r*.44,r*.32,r*.32,'white',0)
      oval(x+r*.4,y+r*.27,r*.135,r*.135,'white',0)
    }
    function cloud(x,y,s){
      c.save();c.translate(x,y);c.scale(s,s)
      shape('M-44 15C-74 14 -70 -21 -46 -25Q-32 -61 4 -42Q19 -36 22 -22C42 -34 55 -16 54 -8C79 -7 80 15 59 15Z','#f2fbff',4.4)
      c.restore()
    }
    function flower(x,y,r,fill=paper){
      c.save();c.translate(x,y);c.scale(r/40,r/40)
      shape('M-12 -22C-11 -48 19 -47 15 -20C43 -34 56 1 26 5C48 29 14 48 2 23C-11 52 -42 34 -26 8C-53 9 -49 -26 -12 -22Z',fill,4.5)
      oval(1,0,12,12,'#ffdf62',4)
      c.restore()
    }
    if(theme===0){
      cloud(79,85,.84);cloud(506,92,1)
      sparkle(158,133,15);sparkle(455,49,12);sparkle(539,185,17)
      shape('M-10 350Q116 271 282 350Q421 271 612 341L612 465H-10Z','#e3faba')
      shape('M-10 369Q169 337 299 398Q449 345 612 365L612 465H-10Z','#f4ffdf')
      // Ears lean outwards, behind the cheeks.
      for(const side of [-1,1]){
        c.save();c.translate(300,0);c.scale(side,1)
        oval(57,118,39,101,paper,6,.24)
        oval(60,105,18,58,'#ffd9de',4.5,.24)
        c.restore()
      }
      oval(385,335,30,29)
      oval(300,311,87,90,paper,6)
      oval(300,338,51,55,'#fff2da',4)
      for(const side of [-1,1]){
        c.save();c.translate(300,0);c.scale(side,1)
        oval(73,324,24,39,paper,5,-.49)
        oval(59,385,43,31,paper,5,-.19)
        oval(61,389,21,13,'#ffd6df',4,-.19)
        c.restore()
      }
      shape('M300 122 C374 122 432 175 432 239 C432 300 372 319 300 319 C228 319 168 300 168 239 C168 175 226 122 300 122Z',paper,6)
      eye(246,218,16);eye(354,218,16)
      oval(210,252,23,13,rose,0);oval(390,252,23,13,rose,0)
      shape('M280 255 Q299 309 320 255Z','#ff8898',4.5)
      shape('M273 248 Q280 267 300 249 Q320 267 327 248',paper,4.5)
      shape('M300 249 Q275 229 300 231 Q325 229 300 249Z',ink,2)
      flower(385,159,34,'#ffd6e5')
      // Wildflowers growing on either side.
      for(const [x,y,r,dir] of [[94,256,44,1],[497,284,49,-1]]){
        c.save();c.translate(x,y);c.scale(dir,1)
        shape('M0 28 Q-11 74 1 114',null,6)
        shape('M-5 91 Q-51 89 -49 48 Q-6 52 -5 91Z','#a2dd80')
        shape('M-3 97 Q43 95 47 56 Q10 53 -3 97Z')
        flower(0,0,r)
        c.restore()
      }
      flower(154,392,30);flower(448,412,23,'#ffcbdc')
      sparkle(45,159,13);sparkle(481,158,17)
    }else if(theme===1){
      cloud(119,95,1.1);cloud(548,43,.58)
      oval(467,129,52,52,'#ffe274')
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5
        shape('M'+(467+66*Math.cos(a))+' '+(129+66*Math.sin(a))+'l'+14*Math.cos(a)+' '+14*Math.sin(a),null,5)
      }
      shape('M-6 301Q99 235 209 308T420 304T608 300V464H-6Z','#bbf6ff')
      shape('M236 188C231 125 149 171 168 124Q197 85 236 146C193 31 280 31 248 142C282 84 357 100 334 140C313 170 284 110 253 187Z','#bef2ff')
      shape('M86 297C83 139 308 123 358 229Q399 302 440 254Q450 230 430 215C489 192 491 240 491 240Q510 185 558 211C552 241 537 265 496 269C455 427 87 448 86 297Z',paper,6)
      shape('M101 334Q257 367 371 314Q348 390 230 393Q142 379 101 334Z','#d3eeff')
      shape('M292 279Q364 286 348 343Q295 345 278 306',paper,5)
      eye(149,271,14);eye(235,271,14)
      oval(124,296,16,9,rose,0);oval(258,296,16,9,rose,0)
      shape('M172 287Q191 315 211 287Z',rose,4)
      shape('M-5 365 Q52 318 103 366T213 366T323 366T433 366T543 366Q575 342 606 357V460H-5Z','#8bdcff')
      shape('M-5 412 Q52 368 103 412T213 412T323 412T433 412T543 412Q575 388 606 407V460H-5Z')
      for(const [x,y,r] of [[54,181,19],[91,150,10],[375,57,18],[561,306,13]])oval(x,y,r,r,paper,4)
      sparkle(364,154,20);sparkle(125,166,14)
    }else{
      star(88,87,38,'#ffdf62');star(530,319,36);star(223,40,21)
      oval(495,91,55,55,'#ffe3ba')
      oval(495,91,91,18,null,5,-.29)
      sparkle(55,261,20);sparkle(418,238,16);sparkle(359,372,20)
      c.save();c.translate(252,218);c.rotate(.57)
      shape('M-46 92Q-67 143 0 215Q65 143 46 92Z','#ffaf54')
      shape('M-24 93Q-30 138 0 167Q30 138 24 93Z','#fff591')
      shape('M-71 -4 Q-143 44 -121 133L-42 81Z')
      shape('M71 -4 Q143 44 121 133L42 81Z')
      shape('M-74 79 Q-118 -74 0 -182 Q118 -74 74 79Z',paper,6)
      shape('M-61 -93Q-40 -151 0 -182Q40 -151 61 -93Z','#ffadb1')
      shape('M-68 79H68L58 105H-58Z','#afbcff')
      oval(0,-20,50);oval(0,-20,39,39,'#cfefff')
      eye(-16,-22,6);eye(16,-22,6);shape('M-8 -7Q0 2 8 -7',null,3.5)
      c.restore()
      cloud(72,424,1.2);cloud(497,426,1.5)
    }
    c.restore()
  }

  // Twelve large rubber stamps cropped from the same original toy portraits as the matching game.
  function sticker(c,atlas,id,x,y,r) {
    const rows=[0,389,722,1086]
    const row=Math.floor(id/4),col=id%4
    const columns=[[0,378,740,1074,1448],[0,389,730,1096,1448],[0,372,714,1092,1448]][row]
    const w=columns[col+1]-columns[col],h=rows[row+1]-rows[row]
    const scale=1.89*r/Math.max(w,h)
    c.save()
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle='#fff'
    c.shadowColor='#3d306652';c.shadowBlur=r*.09;c.shadowOffsetY=r*.04;c.fill()
    c.shadowColor='transparent'
    c.strokeStyle='#d9e6f8';c.lineWidth=2;c.stroke();c.clip()
    // A sibling file:// image can taint a local development canvas. The offline
    // build always uses the embedded portraits. Keep the source entry exportable too.
    if(atlas.src.startsWith('file:')){
      c.fillStyle='#24375d';c.textAlign='center';c.textBaseline='middle'
      c.font=(r*1.4)+'px "Apple Color Emoji","Segoe UI Emoji",sans-serif'
      c.fillText(Array.from('🐼🦊🐰🐤🐘🦁🐷🐸🐻🦒🐮🐱')[id],x,y)
    }else c.drawImage(atlas,columns[col],rows[row],w,h,x-w*scale/2,y-h*scale/2,w*scale,h*scale)
    c.restore()
  }
  // Fill contiguous pixels bounded by template outlines or any child's brush strokes.
  function fill(c,x,y,color) {
    const frame=c.getImageData(0,0,W,H)
    const a=new Uint32Array(frame.data.buffer)
    const start=y*W+x, old=a[start]
    const rgb=parseInt(color.substring(1),16)
    const value=(0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>16))>>>0
    if(old===value || old===0xff644135)return false
    const pending=[start]
    function matches(p){
      const t=a[p]
      return t!==value && (t===old || (Math.abs((old&255)-(t&255))<25 &&
        Math.abs((old>>8&255)-(t>>8&255))<25 && Math.abs((old>>16&255)-(t>>16&255))<25))
    }
    while(pending.length){
      let at=pending.pop()
      if(!matches(at))continue
      const left=at-at%W,right=left+W
      while(at>left&&matches(at-1))at--
      let up=false,down=false
      for(;at<right&&matches(at);at++){
        a[at]=value
        const top=at>=W&&matches(at-W),bottom=at<W*(H-1)&&matches(at+W)
        if(top&&!up)pending.push(at-W)
        if(bottom&&!down)pending.push(at+W)
        up=top;down=bottom
      }
    }
    c.putImageData(frame,0,0)
    return true
  }
  const glyphs={
    brush:'<g transform="rotate(36 24 24)"><rect x="18" y="3" width="12" height="26" rx="6" fill="#ff796b"/><path d="M18 22H30V30H18Z" fill="#8fd6ef"/><path d="M17 31Q24 24 31 31Q38 45 12 44Q17 41 17 31Z" fill="#cf8043"/><path d="M22 8V16" stroke="white"/></g>',
    rainbow:'<path d="M4 38V31A20 20 0 0 1 44 31V38" fill="none" stroke="#ff5661" stroke-width="6"/><path d="M10 38V31A14 14 0 0 1 38 31V38" fill="none" stroke="#ffb515" stroke-width="6"/><path d="M16 38V31A8 8 0 0 1 32 31V38" fill="none" stroke="#1fbd9e" stroke-width="6"/><path d="M6 43Q-2 41 4 35Q8 27 15 33Q24 33 21 42ZM31 43Q23 41 29 35Q33 27 40 33Q49 33 46 42Z" fill="white"/>',
    fill:'<path d="M11 4L26 19" fill="none" stroke-width="5"/><path d="M4 24L23 5L41 23L23 42Q21 44 18 41L4 27Z" fill="#f2f9ff"/><path d="M5 24L35 21L41 23L23 42Q21 44 18 41Z" fill="#46b8ff"/><path d="M40 30Q30 43 41 44Q51 43 40 30Z" fill="#46b8ff"/><path d="M16 9L24 17" fill="none" stroke-width="4"/>',
    stamp:'<g fill="#ac7df8"><ellipse cx="8" cy="21" rx="5" ry="7" transform="rotate(-23 8 21)"/><ellipse cx="18" cy="12" rx="5" ry="7"/><ellipse cx="31" cy="12" rx="5" ry="7"/><ellipse cx="41" cy="21" rx="5" ry="7" transform="rotate(23 41 21)"/><path d="M12 31Q24 13 36 31C45 44 32 44 24 41C14 44 3 43 12 31Z"/></g>',
    eraser:'<path d="M4 27L25 6Q28 3 31 6L43 18Q46 21 43 24L25 42H15L4 31Z" fill="#ff92ad"/><path d="M4 27L14 17L30 34L23 42H15L4 31Z" fill="#9adbf9"/><path d="M24 42H45" fill="none"/>',
    theme:'<rect x="3" y="6" width="42" height="36" rx="6" fill="#a9ebff"/><circle cx="33" cy="17" r="5" fill="#ffdf5e"/><path d="M4 33L17 19L28 30L34 24L44 33V38Q43 42 39 42H9Q4 42 4 37Z" fill="#70d975"/>',
    undo:'<path d="M20 7L4 22L20 36V27Q37 23 39 41Q51 16 20 16Z" fill="#ffb74c"/>',
    album:'<path d="M6 9Q17 5 24 11Q32 5 43 9V40Q33 37 24 43Q16 37 6 40Z" fill="#ecc6ff"/><path d="M24 11V43M11 17L18 18M30 18L38 16M30 25L38 23" fill="none"/>',
    save:'<path d="M6 31V41H42V31" fill="none" stroke-width="4"/><path d="M17 5H31V20H41L24 36L7 20H17Z" fill="#65c7fc"/>',
    finish:'<path fill="none" d="M6 25L18 37L42 11" stroke="white" stroke-width="8"/>'
  }
  function icon(k){return '<svg viewBox="0 0 48 48" fill="none" stroke="#314879" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>'}
  const albumKey='happy-island.art.v1'
  let album=[],persistent=true
  try{
    const saved=JSON.parse(localStorage.getItem(albumKey)||'[]')
    if(Array.isArray(saved))album=saved.filter(data=>typeof data==='string'&&data.startsWith('data:image/png;base64,')).slice(0,6)
  }catch{persistent=false}
  function remember(data,draft){
    album=[data,...album.filter(v=>v!==data && v!==draft)].slice(0,6)
    // Keep a bounded album in memory even when private browsing blocks storage.
    try{
      localStorage.setItem(albumKey,JSON.stringify(album))
      persistent=true
    }catch{persistent=false}
  }
  function download(src){
    const a=document.createElement('a')
    a.href=src
    a.download='宝贝欢乐岛-神奇画板-'+Date.now()+'.png'
    document.body.append(a)
    a.click()
    a.remove()
  }

  window.islandGames[8]=function paint(api){
    const area=document.createElement('section')
    area.className='paint-studio'
    area.setAttribute('aria-label','神奇画板')
    const tools=[['brush','画笔'],['rainbow','彩虹'],['fill','涂色'],['stamp','印章'],['eraser','橡皮']]
    const actions=[['theme','换图'],['undo','撤销'],['album','画册'],['save','保存'],['finish','完成']]
    area.innerHTML='<div class="paint-tools">'+tools.map(([k,name])=>'<button data-tool="'+k+'">'+icon(k)+'<span>'+name+'</span></button>').join('')+'</div>'+
      '<div class="paint-easel"><canvas class="paint-paper" width="1200" height="900" tabindex="0"></canvas></div>'+
      '<div class="paint-palette"><div class="paint-swatches"></div><div class="paint-sizes">'+['细','中','粗'].map((title,i)=>'<button data-size="'+i+'" aria-label="'+title+'"><i></i></button>').join('')+'</div></div>'+
      '<div class="paint-actions">'+actions.map(([k,name])=>'<button class="paint-'+k+'">'+icon(k)+'<span>'+name+'</span></button>').join('')+'</div>'+
      '<dialog class="paint-gallery" aria-label="我的画册"><header><b>我的画册</b><button class="paint-close" aria-label="关闭画册">'+api.icon('close')+'</button></header><div class="paint-prints"></div><p></p></dialog>'
    api.root.append(area)
    const $=s=>area.querySelector(s)
    const paper=$('.paint-paper'),c=paper.getContext('2d',{willReadFrequently:true})
    const original=document.createElement('canvas')
    original.width=W;original.height=H
    const base=original.getContext('2d',{willReadFrequently:true})
    let template=-1
    const target=[1,3,5][api.level]
    const pages=themes.map(()=>({ops:[],saved:false,archived:0,draft:null}))
    let theme=0,tool='brush',color=0,size=1,stamp=0,stroke=null,done=false,eraser
    const page=()=>pages[theme]
    const count=()=>page().archived+page().ops.length
    const point=e=>{
      const r=paper.getBoundingClientRect()
      return [Math.max(0,Math.min(W-1,Math.floor((e.clientX-r.left)*W/r.width))),
              Math.max(0,Math.min(H-1,Math.floor((e.clientY-r.top)*H/r.height)))]
    }
    function status(){
      const n=count()
      api.progress(Math.min(n,target),target,false)
      $('.paint-undo').disabled=!page().ops.length
      $('.paint-save').disabled=!n
      $('.paint-finish').disabled=n<target
      area.dataset.strokes=n
    }
    function sync(){
      for(const key of ['tool','color','size','stamp']){
        const val=({tool,color,size,stamp})[key]
        for(const btn of area.querySelectorAll('[data-'+key+']')){
          btn.setAttribute('aria-pressed',String(btn.dataset[key]===String(val)))
        }
      }
      area.dataset.tool=tool
      area.style.setProperty('--paint-ink',palette[color][1])
    }
    function swatches(){
      const sw=$('.paint-swatches')
      if(tool==='stamp'){
        sw.innerHTML=animals.map((name,i)=>'<button class="paint-animal" data-stamp="'+i+'" aria-label="'+name+'"><canvas width="140" height="140"></canvas></button>').join('')
        sw.querySelectorAll('canvas').forEach((v,i)=>sticker(v.getContext('2d'),api.animals,i,70,70,67))
      }else sw.innerHTML=palette.map(([name,tint],i)=>'<button data-color="'+i+'" aria-label="'+name+'" class="paint-color" style="--tint:'+tint+'"></button>').join('')
      sync()
    }
    function setTool(next){
      const redraw=(tool==='stamp')!==(next==='stamp')
      tool=next
      if(redraw)swatches()
      else sync()
    }
    function mark(op,i){
      const p=op.xy, x=p[i],y=p[i+1]
      if(op.tool==='fill')return fill(c,x,y,op.color)
      if(op.tool==='stamp'){sticker(c,api.animals,op.stamp,x,y,[52,90,135][op.size]);return true}
      const ax=i?p[i-2]:x,ay=i?p[i-1]:y
      const rgb=op.tool==='eraser'?eraser:op.tool==='rainbow'?'hsl('+op.hue+',90%,60%)':op.color
      c.strokeStyle=c.fillStyle=rgb
      c.lineWidth=[10,24,52][op.size]*(op.tool==='eraser'?2:1)
      c.lineCap=c.lineJoin='round'
      c.beginPath()
      if(!i){c.arc(x,y,c.lineWidth/2,0,2*Math.PI);c.fill()}
      else{c.moveTo(ax,ay);c.lineTo(x,y);c.stroke()}
      op.hue=(op.hue+Math.hypot(x-ax,y-ay)*.63)%360
      return true
    }
    function render(){
      // Reuse the exact clean bitmap on undo, preserving antialiased edges.
      if(template!==theme){
        outline(base,theme)
        eraser=c.createPattern(original,'no-repeat')
        template=theme
      }
      c.drawImage(original,0,0)
      const snapshot=page().snapshot
      if(snapshot)c.drawImage(snapshot,0,0)
      for(const op of page().ops){
        op.hue=0
        for(let i=0;i<op.xy.length;i+=2)mark(op,i)
      }
      paper.setAttribute('aria-label',themes[theme]+'，画纸')
      area.dataset.page=theme
      status()
    }
    function save(forceDownload=false,background=false){
      if(!count())return
      if(!page().saved||forceDownload){
        let src
        try{src=paper.toDataURL('image/png')}catch{return false}
        if(!src.startsWith('data:image/png;base64,'))return false
        // Repeated background saves of this page share one album slot.
        // Never replace an earlier finished picture that happens to match.
        const draft=page().draft
        const own=draft===src||!album.includes(src)
        remember(src,draft)
        page().draft=background&&own?src:null
        page().saved=true
        if(forceDownload)download(src)
      }
      if(!background)page().draft=null
      return true
    }
    function begin(xy,pointer){
      if(stroke||done||gallery.open)return
      if(tool==='eraser'&&!count())return api.say('先画几笔，再试试橡皮吧！')
      const op={tool,size,stamp,color:palette[color][1],xy,hue:0}
      if(!mark(op,0)){api.say('换个颜色，点在轮廓里面吧！');return}
      stroke={op,pointer}
      if(tool==='stamp'||tool==='fill')api.pop(false)
      if(tool==='fill'||tool==='stamp'||pointer===null)commit()
    }
    function move(xy){
      if(!stroke)return
      const {op}=stroke
      const n=op.xy.length
      if(xy[0]===op.xy[n-2]&&xy[1]===op.xy[n-1])return
      op.xy.push(...xy)
      mark(op,n)
    }
    function commit(announce=true){
      if(!stroke)return
      const p=page(),op=stroke.op
      stroke=null
      p.saved=false
      p.ops.push(op)
      // Compact long drawings in batches. Keep 48 or more recent actions undoable.
      if(p.ops.length>96){
        const tail=p.ops.splice(49)
        render()
        if(!p.snapshot){
          p.snapshot=document.createElement('canvas')
          p.snapshot.width=W;p.snapshot.height=H
        }
        p.snapshot.getContext('2d').drawImage(paper,0,0)
        p.archived+=p.ops.length
        p.ops=tail
        render()
      }
      status()
      if(count()===target)api.say('可以继续画，也可以点完成！',announce&&'filled8')
      else if(count()<target)api.say('再画 '+(target-count())+' 笔，就能点完成啦！')
      else api.say('画好后，点完成吧！')
    }
    paper.onpointerdown=e=>{
      if(e.button!==0||stroke||!e.isPrimary)return
      e.preventDefault()
      paper.setPointerCapture(e.pointerId)
      begin(point(e),e.pointerId)
    }
    paper.onpointermove=e=>{
      if(stroke?.pointer!==e.pointerId)return
      for(const p of e.getCoalescedEvents?.()||[])move(point(p))
      move(point(e))
    }
    paper.onpointerup=e=>{
      if(stroke?.pointer!==e.pointerId)return
      move(point(e))
      commit()
    }
    paper.onlostpointercapture=paper.onpointercancel=e=>{if(stroke?.pointer===e.pointerId)commit()}
    // End the stroke in the old coordinate system. An eventual pointerup
    // after rotation must not draw a line to the same finger on the new page.
    function endStroke(){commit(false)}
    function keepPainting(){
      endStroke()
      if(!done)save(false,true)
    }
    function visibility(){if(document.hidden)keepPainting()}
    window.addEventListener('resize',endStroke)
    window.addEventListener('pagehide',keepPainting)
    document.addEventListener('visibilitychange',visibility)
    const gallery=$('.paint-gallery')
    function showArtwork(tile){
      const full=!!tile
      gallery.classList.toggle('enlarged',full)
      for(const option of gallery.querySelectorAll('figure')){
        option.hidden=full&&option!==tile
        option.querySelector('img').setAttribute('aria-expanded',String(full))
      }
      gallery.querySelector('b').textContent=full?'我的作品':'我的画册'
      gallery.scrollTop=0
    }
    function openAlbum(){
      showArtwork(null)
      const prints=$('.paint-prints')
      prints.replaceChildren()
      for(const src of album){
        const tile=document.createElement('figure')
        tile.className='paint-thumb'
        const image=new Image()
        image.alt='我的画作'
        image.src=src
        image.tabIndex=0
        image.setAttribute('role','button')
        image.setAttribute('aria-expanded','false')
        image.setAttribute('aria-label','放大或缩小作品')
        image.onclick=()=>showArtwork(gallery.classList.contains('enlarged')?null:tile)
        image.onkeydown=e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();image.click()}
        }
        const btn=document.createElement('button')
        btn.innerHTML=icon('save')+'保存图片'
        btn.onclick=()=>download(src)
        tile.append(image,btn)
        prints.append(tile)
      }
      gallery.querySelector('p').textContent=album.length?
        (persistent?'最多保留最近 6 幅。点画放大，再点缩小。':'当前只能临时保存，请把喜欢的画导出。'):'画好后点「完成」，就能在这里找到它。'
      api.quiet()
      gallery.showModal()
    }
    $('.paint-close').onclick=()=>gallery.close()
    gallery.oncancel=e=>{
      e.stopPropagation()
      if(gallery.classList.contains('enlarged')){e.preventDefault();showArtwork(null)}
    }
    area.addEventListener('click',e=>{
      const btn=e.target.closest('button')
      if(!btn||done||stroke||gallery.contains(btn))return
      const data=btn.dataset
      api.pop(false)
      if(data.tool){
        setTool(data.tool)
        const cues={fill:'hint8',stamp:'stamp8',rainbow:'rainbow8'}
        const tips={brush:'在纸上画一画吧。',rainbow:'画一条彩虹吧！',stamp:'选一只小动物，再点点画纸。',eraser:'轻轻擦一擦，就能还原画纸。',fill:'选好颜色，再点想涂的地方。'}
        api.say(tips[tool],cues[tool])
      }else if(data.color!=null){
        color=+data.color
        setTool(tool==='fill'?'fill':'brush')
      }else if(data.size!=null){
        size=+data.size
        if(tool==='fill')tool='brush'
        sync()
      }else if(data.stamp!=null){
        stamp=+data.stamp;sync()
      }else if(btn.matches('.paint-theme')){
        api.quiet()
        save()
        theme=(theme+1)%themes.length
        render()
        api.say(themes[theme]+'，再点换图能转回来。')
      }else if(btn.matches('.paint-undo')){
        api.quiet()
        page().ops.pop()
        page().saved=false
        render()
        api.say('撤销了一笔。')
      }else if(btn.matches('.paint-save')){
        if(!save(true)){api.say('这次保存失败了，先截个图吧。');return}
        api.say(persistent?'画册里也有一份哦！':'请保存图片，画册只在本次打开时可用。')
      }else if(btn.matches('.paint-album')){
        openAlbum()
      }else if(btn.matches('.paint-finish')&&count()>=target){
        const ok=save()
        done=true
        api.progress(target,target)
        api.win(!ok?'画好啦！这次图片未能保存。':persistent?'新作品放进画册啦！':'作品暂存在画册，请及时导出。')
      }
    })
    api.hint(()=>{
      if(done||stroke)return
      setTool('fill')
      api.say('选个颜色，再点要涂的地方。','hint8')
    })
    swatches()
    render()
    api.say('选个颜色，在纸上画一画吧！','intro8')
    return ()=>{
      window.removeEventListener('resize',endStroke)
      window.removeEventListener('pagehide',keepPainting)
      document.removeEventListener('visibilitychange',visibility)
      if(gallery.open)gallery.close()
      keepPainting()
      gallery.replaceChildren()
    }
  }
})()
