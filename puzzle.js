'use strict'
;(() => {
  const names = ['熊猫的野餐','小狐狸堆沙堡','小兔种萝卜','小熊堆雪人','小恐龙出壳啦','小汽车去郊游','小海豚跳浪花','小熊坐热气球']
  let previous=-1
  const remaining=[]
  function drawScene(){
    if(!remaining.length)remaining.push(...names.keys())
    const options=remaining.filter(n=>n!==previous)
    previous=options[Math.floor(Math.random()*options.length)]
    remaining.splice(remaining.indexOf(previous),1)
    return previous
  }

  // Draw each edge clockwise. The adjacent piece traverses the same curve
  // backwards, so a round knob always mates with a matching socket.
  function contour(w,h,edges) {
    const path = new Path2D()
    const span = Math.min(w,h), radius = .16*span
    const starts = [[0,0,1,0],[w,0,0,1],[w,h,-1,0],[0,h,0,-1]]
    path.moveTo(0,0)
    starts.forEach(([x,y,dx,dy],side)=>{
      const length = dx ? w : h, depth = edges[side]*span
      const at = (u,v)=>[x+dx*u+dy*v, y+dy*u-dx*v]
      if (depth) {
        const tab = (u,v)=>at(length/2+u*radius,v*depth)
        path.lineTo(...tab(-1,0))
        path.bezierCurveTo(...tab(-.16,0),...tab(-.73,.054),...tab(-.73,.118))
        path.bezierCurveTo(...tab(-.73,.26),...tab(.73,.26),...tab(.73,.118))
        path.bezierCurveTo(...tab(.73,.054),...tab(.16,0),...tab(1,0))
      }
      path.lineTo(...at(length,0))
    })
    path.closePath()
    return path
  }

  window.islandGames[3] = function playPuzzle(api) {
    const cols = api.level === 0 ? 2 : 3, rows = api.level === 2 ? 3 : 2
    const total = cols*rows
    const scene=drawScene()
    const title = names[scene]
    const table = document.createElement('div')
    table.className = 'puzzle-table'
    table.style.setProperty('--cols',cols)
    table.style.setProperty('--rows',rows)
    table.innerHTML =
      '<div class="puzzle-frame"><div class="puzzle-cells" role="group">'+
      '<canvas width="1440" height="1080" aria-hidden="true"></canvas></div></div>'+
      '<div class="puzzle-tray" role="group" aria-label="拼图块"></div>'
    api.root.append(table)
    const cells = table.querySelector('.puzzle-cells'), tray = table.querySelector('.puzzle-tray')
    cells.setAttribute('aria-label',title+'拼图板')
    const picture = cells.firstChild, ctx = picture.getContext('2d')
    const W = picture.width, H = picture.height, w = W/cols, h = H/rows
    let stroke = 0
    const atlas = scene<4 ? api.scenes : api.adventures
    const paint = (c,x=0,y=0)=>c.drawImage(atlas,724*(scene%2)+2,543*Math.floor((scene%4)/2)+2,720,539,x,y,W,H)
    const pieces = []
    let active = null, hint = null, hover = null, drag = null, done = 0
    const sign = ()=>Math.random()<.5 ? 1 : -1
    for (let id=0; id<total; id++) {
      const col = id%cols, row = Math.floor(id/cols)
      const edges = [
        row ? -pieces[id-cols].edges[2] : 0,
        col<cols-1 ? sign() : 0,
        row<rows-1 ? sign() : 0,
        col ? -pieces[id-1].edges[1] : 0
      ]
      const slot = document.createElement('button')
      slot.type = 'button'
      slot.className = 'puzzle-slot'
      slot.dataset.slot = id
      slot.setAttribute('aria-label','第'+(row+1)+'行，第'+(col+1)+'格')
      const piece = {id, edges, x:col*w, y:row*h, path:contour(w,h,edges), slot}
      pieces.push(piece)
      slot.onclick = e=>{
        if (drag || done===total) return
        if (active) place(piece,e.detail===0)
        else api.say('先选一块喜欢的拼图吧！')
      }
      cells.append(slot)
    }

    // Keep one continuous faint picture behind the cut-outs. No seams remain
    // on the finished picture, even when the CSS grid rounds to odd pixels.
    function drawBoard() {
      ctx.clearRect(0,0,W,H)
      if (done===total) { paint(ctx); return }
      ctx.globalAlpha = [.52,.38,.25][api.level]
      paint(ctx)
      ctx.globalAlpha = 1
      for (const p of pieces) {
        ctx.save()
        ctx.translate(p.x,p.y)
        if (p.slot.disabled) {
          ctx.clip(p.path)
          paint(ctx,-p.x,-p.y)
        }
        ctx.restore()
      }
      for (const p of pieces) {
        if (p.slot.disabled) continue
        ctx.save()
        ctx.translate(p.x,p.y)
        ctx.lineJoin = 'round'
        ctx.strokeStyle = '#355d7990'
        ctx.lineWidth = stroke*1.6
        ctx.stroke(p.path)
        ctx.strokeStyle = '#fffff7'
        ctx.lineWidth = stroke*.86
        ctx.stroke(p.path)
        ctx.restore()
      }
      for (const p of new Set([hint,hover])) {
        if (!p || p.slot.disabled) continue
        ctx.save()
        ctx.translate(p.x,p.y)
        ctx.fillStyle = p===hint ? '#ffcf287d' : '#fffde567'
        ctx.fill(p.path)
        ctx.strokeStyle = p===hint ? '#e88710' : '#1196c1'
        ctx.lineWidth = stroke*3.6
        ctx.stroke(p.path)
        ctx.strokeStyle = p===hint ? '#fff460' : 'white'
        ctx.lineWidth = stroke*1.95
        ctx.stroke(p.path)
        ctx.restore()
      }
    }

    // Size the bitmap to the screen pixel grid so thin curves stay continuous
    // when the iPad rotates or a small landscape phone shows nine pieces.
    function fitBoard() {
      const rect = cells.getBoundingClientRect()
      const scale = Math.min(devicePixelRatio || 1, 2.5)
      picture.width = Math.max(1,Math.round(rect.width*scale))
      picture.height = Math.max(1,Math.round(rect.height*scale))
      const ratio = picture.width/W
      ctx.setTransform(ratio,0,0,picture.height/H,0,0)
      stroke = Math.max(1.45/ratio,Math.min(w,h)*.018)
      drawBoard()
    }

    function makePiece(p,index) {
      const button = document.createElement('button')
      p.button = button
      button.type = 'button'
      button.className = 'puzzle-piece'
      button.dataset.piece = p.id
      button.setAttribute('aria-pressed','false')
      button.setAttribute('aria-label','第'+(index+1)+'块拼图')
      const chip = document.createElement('canvas')
      chip.setAttribute('aria-hidden','true')
      const pad = Math.ceil(Math.min(w,h)*.35)
      const edge = Math.min(w,h)*.018
      chip.width = w+2*pad
      chip.height = h+2*pad
      const c = chip.getContext('2d')
      c.translate(pad,pad)
      c.lineJoin = 'round'
      c.lineWidth = edge*4.5
      c.strokeStyle = '#fff9df'
      c.stroke(p.path)
      c.clip(p.path)
      paint(c,-p.x,-p.y)
      c.lineWidth = edge*1.2
      c.strokeStyle = '#ffffff91'
      c.stroke(p.path)
      button.append(chip)
      button.onclick = e=>{
        if (drag || button.disabled || (e.detail && button.moved)) return
        select(p)
        api.pop(false)
        api.say('再点一下它的位置。')
        if (!e.detail) pieces.find(item=>!item.slot.disabled).slot.focus({preventScroll:true})
      }
      button.onpointerdown = e=>{
        if (drag || e.button!==0 || !e.isPrimary || button.disabled) return
        button.moved = false
        drag = {p,id:e.pointerId,x:e.clientX,y:e.clientY}
        button.setPointerCapture(e.pointerId)
      }
      button.onpointermove = e=>{
        if (drag?.id!==e.pointerId || drag.p!==p) return
        if (!button.moved) {
          if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return
          button.moved = true
          button.classList.add('is-moving')
          if (active!==p) select(p)
        }
        const box = button.getBoundingClientRect()
        chip.style.transform = 'translate('+(e.clientX-box.left-box.width/2)+'px,'+
          (e.clientY-box.top-box.height/2)+'px) scale(1.1)'
        const over = target(e)
        if (hover!==over) {hover=over; drawBoard()}
      }
      button.onpointerup = e=>{
        if (drag?.id!==e.pointerId || drag.p!==p) return
        const over = button.moved && target(e)
        stopDrag()
        if (over) place(over,false)
      }
      button.onlostpointercapture = button.onpointercancel = e=>{
        if (drag?.id===e.pointerId && drag.p===p) stopDrag()
      }
      tray.append(button)
    }

    // Allow a small margin around the right cell to accommodate little fingers.
    function target(e) {
      const rect = cells.getBoundingClientRect()
      const x = (e.clientX-rect.left)/rect.width*cols
      const y = (e.clientY-rect.top)/rect.height*rows
      if (Math.abs(x-active.id%cols-.5)<.65 && Math.abs(y-Math.floor(active.id/cols)-.5)<.65) return active
      if (x>=0 && x<cols && y>=0 && y<rows) return pieces[Math.floor(y)*cols+Math.floor(x)]
      return null
    }
    function stopDrag() {
      if (!drag) return
      const b = drag.p.button
      b.classList.remove('is-moving')
      b.firstChild.style.transform = ''
      hover = null
      drag = null
      drawBoard()
    }
    function select(p,guide=false) {
      active?.button.setAttribute('aria-pressed','false')
      active = p
      active?.button.setAttribute('aria-pressed','true')
      if (hint) {
        hint.button.classList.remove('is-hint')
        hint.slot.classList.remove('is-hint')
        hint.slot.removeAttribute('aria-description')
      }
      hint = guide ? p : null
      if (hint) {
        hint.button.classList.add('is-hint')
        hint.slot.classList.add('is-hint')
        hint.slot.setAttribute('aria-description','提示位置')
      }
      drawBoard()
    }
    function place(p,keyboard) {
      if (!active || done===total) return
      if (p!==active) {
        api.say('换个地方试试吧！')
        if (!p.slot.disabled) {
          p.slot.classList.add('is-try')
          api.later(()=>p.slot.classList.remove('is-try'),380)
        }
        return
      }
      p.slot.disabled = p.button.disabled = true
      api.progress(++done,total)
      select(null)
      api.pop(true)
      if (done===total) {
        table.classList.add('is-complete')
        api.say(title+'，拼好啦！')
        api.later(()=>api.win('拼好了一幅漂亮的画！'),1500)
      } else {
        api.say('对啦！还剩'+(total-done)+'块。')
        if (keyboard) tray.querySelector('button:enabled').focus({preventScroll:true})
      }
    }

    const shuffled = pieces.slice()
    for(let i=total-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1))
      ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
    }
    if (shuffled.every((p,i)=>p.id===i)) shuffled.reverse()
    shuffled.forEach(makePiece)
    api.hint(()=>{
      if (done===total || drag) return
      select(active || pieces.find(p=>!p.slot.disabled),true)
      api.say('看，金色的地方就是它的家！','hint3')
    })
    api.progress(0,total)
    api.say('把拼图放到对应的位置吧！','intro3')
    fitBoard()
    const resize = new ResizeObserver(fitBoard)
    resize.observe(cells)
    // Restore the chip to its tray without clearing a deliberate selection.
    function interrupt(){
      if(!drag)return
      drag.p.button.moved=true
      stopDrag()
    }
    window.addEventListener('resize',interrupt)
    document.addEventListener('visibilitychange',interrupt)
    return ()=>{
      window.removeEventListener('resize',interrupt)
      document.removeEventListener('visibilitychange',interrupt)
      resize.disconnect()
      drag=null
      table.remove()
    }
  }
})()
