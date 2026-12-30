'use strict'
window.islandGames[0] = function playPairs(api) {
  const {names,drawAnimal} = api
  const total = [3, 4, 6][api.level]
  const table = document.createElement('div')
  table.className = 'pairs-table'
  table.dataset.pairs = total
  table.setAttribute('role','group')
  table.setAttribute('aria-label','找出相同的动物')
  api.root.append(table)

  function shuffled(items) {
    for (let i = items.length-1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i+1))
      ;[items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }

  const back = `<span class="pairs-side pairs-back" aria-hidden="true">
    <svg viewBox="0 0 120 120" class="pairs-paw">
      <g fill="#ffdc75">
        <ellipse cx="21" cy="51" rx="12" ry="16" transform="rotate(-27 21 51)"/>
        <ellipse cx="45" cy="30" rx="13" ry="18" transform="rotate(-10 45 30)"/>
        <ellipse cx="75" cy="30" rx="13" ry="18" transform="rotate(10 75 30)"/>
        <ellipse cx="99" cy="51" rx="12" ry="16" transform="rotate(27 99 51)"/>
        <path d="M60 51C44 51 25 73 24 89C23 113 51 101 60 101S97 113 96 89C95 73 76 51 60 51Z"/>
      </g>
      <g fill="#fff7d0" transform="translate(0 -3)">
        <ellipse cx="21" cy="51" rx="12" ry="15" transform="rotate(-27 21 51)"/>
        <ellipse cx="45" cy="30" rx="13" ry="17" transform="rotate(-10 45 30)"/>
        <ellipse cx="75" cy="30" rx="13" ry="17" transform="rotate(10 75 30)"/>
        <ellipse cx="99" cy="51" rx="12" ry="15" transform="rotate(27 99 51)"/>
        <path d="M60 51C44 51 25 73 24 89C23 113 51 101 60 101S97 113 96 89C95 73 76 51 60 51Z"/>
      </g>
      <path fill="#ff9175" d="M60 73C48 59 33 76 60 91C87 76 72 59 60 73Z"/>
    </svg></span>`
  const front = `<span class="pairs-side pairs-front" aria-hidden="true">
    <canvas width="360" height="360"></canvas>
    <svg viewBox="0 0 40 40" class="pairs-tick">
      <circle cx="20" cy="20" r="18" fill="#12ae6d" stroke="white" stroke-width="3"/>
      <path d="M11 20L17 26L29 14" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg></span>`

  const animals = shuffled([...names.keys()]).slice(0,total)
  const tiles = shuffled(animals.concat(animals)).map((animal,index)=>{
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'pairs-card'
    button.dataset.animal = animal
    button.innerHTML = '<span class="pairs-flip">'+back+front+'</span>'
    drawAnimal(button.querySelector('canvas'),animal)
    const tile = {animal,index,button}
    mark(tile,'back')
    button.onclick = () => flip(tile)
    table.append(button)
    return tile
  })

  let first = null, guided = null, locked = false, done = 0, turns = 0
  function mark(tile,state) {
    const {button,index,animal} = tile
    button.dataset.state = state
    button.disabled = state === 'done'
    button.setAttribute('aria-pressed',String(state !== 'back'))
    const label = state === 'back' ? '未翻开' : names[animal] + (state === 'done' ? '，配对成功' : '')
    button.setAttribute('aria-label','第'+(index+1)+'张，'+label)
  }

  function guide(animal) {
    guided = animal
    for (const tile of tiles) {
      const show = tile.animal === animal && tile.button.dataset.state === 'back'
      tile.button.classList.toggle('pairs-guide',show)
      if (show) tile.button.setAttribute('aria-description','提示牌')
      else tile.button.removeAttribute('aria-description')
    }
  }
  api.hint(()=>{
    if (locked) return
    const target = first || tiles.find(tile=>tile.button.dataset.state === 'back')
    if (!target) return
    guide(target.animal)
    api.say(first ? '点亮的牌就是它的朋友！' : '两张金色的牌是一对！','hint0')
  })

  function flip(tile) {
    if (locked || tile.button.dataset.state !== 'back') return
    mark(tile,'up')
    if (!first) {
      first = tile
      guide(guided === tile.animal ? guided : null)
      api.pop(false)
      api.say('找找一样的'+names[tile.animal]+'！','animal'+tile.animal)
      return
    }
    guide(null)
    const other = first
    first = null
    turns++
    const next = turns % 2 ? '轮到大人啦！' : '轮到宝贝啦！'
    if (other.animal !== tile.animal) {
      // Keep both faces visible long enough to remember. Ignore a third
      // tap until the cards turn back over.
      locked = true
      api.pop(false)
      api.say('记住它们的位置，'+next,'turn'+(turns%2))
      api.later(()=>{
        mark(other,'back')
        mark(tile,'back')
        locked = false
      },1250)
      return
    }
    const keyboard = tile.button.matches(':focus-visible')
    mark(other,'done')
    mark(tile,'done')
    api.progress(++done,total)
    api.pop(true)
    if (done === total) {
      locked = true
      api.say('动物朋友都到齐了！',false)
      api.later(()=>api.win('一起找到了'+done+'对动物朋友！'),720)
    } else {
      api.say('配对成功，'+next,'pairGood'+(turns%2))
      if (keyboard) tiles.find(t=>!t.button.disabled).button.focus({preventScroll:true})
    }
  }
  api.progress(0,total)
  api.say('宝贝先翻两张，找一样的动物！','intro0')
  return () => {locked=true;table.remove()}
}
