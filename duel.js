'use strict'
window.islandGames[11] = function playTogether(api) {
  const {names,drawAnimal:draw} = api
  const players = ['宝贝','家人']
  const keys = ['123456789','qweasdzxc']
  const count = [4,6,9][api.level], rounds = [3,4,5][api.level]
  const animals = names.map((_,i)=>i)
  const targets = shuffle(animals.slice()).slice(0,rounds)
  const tick = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 16l7 7L26 9" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const heart = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 35C14 31 2 22 2 13C2 3 14 1 20 9C26 1 38 3 38 13C38 22 26 31 20 35Z" fill="#ff5971" stroke="#fff" stroke-width="3"/><path d="M8 14Q8 9 12 9" fill="none" stroke="#ffb3c4" stroke-linecap="round" stroke-width="3"/></svg>'
  const game = document.createElement('div')
  game.className = 'duel-game'
  game.dataset.rounds = rounds
  game.dataset.count = count
  game.innerHTML = `
    <div class="duel-goal" role="img">
      <div class="duel-round"></div>
      <div class="duel-medal">
        <canvas width="360" height="360"></canvas>
        <strong></strong>
      </div>
      <div class="duel-team" aria-hidden="true">
        <i>${tick}</i>${heart}<i>${tick}</i>
      </div>
    </div>
    ${players.map((name,i)=>`
      <section class="duel-side" data-side="${i}" aria-label="${name}">
        <div class="duel-label"><span>${name}</span></div>
        <div class="duel-grid"></div>
      </section>`).join('')}`
  const goal = game.querySelector('.duel-goal')
  const sides = [...game.querySelectorAll('.duel-side')]
  const stamps = [...goal.querySelectorAll('i')]
  let round = 0
  api.root.append(game)

  function shuffle(items) {
    for(let i=items.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1))
      ;[items[i],items[j]] = [items[j],items[i]]
    }
    return items
  }

  function newRound() {
    const target = targets[round]
    game.dataset.round = round
    game.dataset.target = target
    game.dataset.state = 'ready'
    goal.setAttribute('aria-label',`第${round+1}轮，一起找${names[target]}`)
    goal.querySelector('.duel-round').textContent = `第 ${round+1} 轮`
    goal.querySelector('strong').textContent = '找'+names[target]
    draw(goal.querySelector('canvas'),target)
    // Same set for both players. Keep the two answers in different positions.
    const deck = shuffle(animals.filter(id=>id!==target)).slice(0,count-1)
    const left = shuffle([...deck,target]), right = shuffle(left.slice())
    if(left.indexOf(target)===right.indexOf(target))right.push(right.shift())
    sides.forEach((side,i)=>{
      side.dataset.found = 'false'
      stamps[i].classList.remove('lit')
      const grid = side.querySelector('.duel-grid')
      grid.replaceChildren()
      for(const [slot,id] of (i ? right : left).entries()){
        const button = document.createElement('button')
        button.className = 'duel-pick'
        button.dataset.animal = id
        button.setAttribute('aria-label',players[i]+'，'+names[id])
        button.setAttribute('aria-keyshortcuts',keys[i][slot].toUpperCase())
        button.innerHTML = '<canvas width="300" height="300" aria-hidden="true"></canvas>'
        draw(button.firstChild,id)
        // Each finger has its own pointer. Ignore its later compatibility click.
        button.onpointerdown = event=>{
          if(event.button!==0)return
          event.preventDefault()
          choose(i,button)
        }
        button.onclick = event=>{if(event.detail===0)choose(i,button)}
        grid.append(button)
      }
    })
    api.say(`一人一边，找找${names[target]}！`,round ? 'animal'+target : 'intro11')
  }

  function choose(i,button) {
    const side = sides[i], target = targets[round]
    if(game.dataset.state!=='ready' || side.dataset.found==='true' || !side.contains(button))return
    if(+button.dataset.animal!==target){
      api.pop()
      button.classList.add('try-again')
      api.later(()=>button.classList.remove('try-again'),360)
      api.say(`再看看，找${names[target]}哦！`)
      return
    }
    const focused = side.contains(document.activeElement)
    side.dataset.found = 'true'
    stamps[i].classList.add('lit')
    button.classList.remove('is-hint')
    button.classList.add('matched')
    button.insertAdjacentHTML('beforeend','<i>'+tick+'</i>')
    side.querySelectorAll('button').forEach(b=>b.disabled=true)
    const other = sides[1-i]
    if(other.dataset.found!=='true'){
      api.pop()
      api.say(`${players[i]}找到了，${players[1-i]}加油！`)
      if(focused)other.querySelector('button').focus({preventScroll:true})
      return
    }
    game.dataset.state = 'paired'
    api.pop(true)
    api.progress(round+1,rounds)
    api.say(`你们都找到${names[target]}啦！`)
    api.later(()=>{
      if(round+1===rounds){
        api.win(`一起找到了 ${rounds} 对小动物，击个掌吧！`)
      }else{
        round++
        newRound()
        if(focused && document.activeElement===document.body)sides[0].querySelector('button').focus({preventScroll:true})
      }
    },900)
  }

  function keydown(event) {
    if(event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.isComposing)return
    keys.forEach((row,i)=>{
      const slot = row.indexOf(event.key.toLowerCase())
      if(slot<0 || slot>=count)return
      event.preventDefault()
      choose(i,sides[i].querySelectorAll('button')[slot])
    })
  }
  api.hint(()=>{
    if(game.dataset.state!=='ready')return
    for(const side of sides){
      if(side.dataset.found==='false')side.querySelector(`[data-animal="${targets[round]}"]`).classList.add('is-hint')
    }
    api.say('看，发光的小动物在等你们呢！','hint11')
  })
  api.progress(0,rounds)
  newRound()
  document.addEventListener('keydown',keydown)
  return ()=>document.removeEventListener('keydown',keydown)
}
