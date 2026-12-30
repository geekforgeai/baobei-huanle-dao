'use strict'
;(() => {
  // The holes reuse the same tiny set of shaded toy parts. Only a mole that is
  // above ground has an animated layer; its paws disappear below the front lip.
  const parts = `
    <svg class="mole-defs" aria-hidden="true" width="0" height="0">
      <defs>
        <linearGradient id="m5-soil" x2="0" y2="1">
          <stop stop-color="#f9cb79"/><stop offset=".42" stop-color="#e79a44"/>
          <stop offset=".86" stop-color="#c1702c"/><stop offset="1" stop-color="#914519"/>
        </linearGradient>
        <linearGradient id="m5-earth" x2=".1" y2="1">
          <stop stop-color="#472416"/><stop offset=".36" stop-color="#6d351a"/>
          <stop offset="1" stop-color="#b86428"/>
        </linearGradient>
        <radialGradient id="m5-grass" cx=".35" cy=".04" r=".98">
          <stop stop-color="#edfb70"/><stop offset=".55" stop-color="#91d838"/>
          <stop offset="1" stop-color="#389b38"/>
        </radialGradient>
        <radialGradient id="m5-fur" cx=".32" cy=".23" r=".78">
          <stop stop-color="#df9d64"/><stop offset=".58" stop-color="#b6693e"/>
          <stop offset=".86" stop-color="#884224"/><stop offset="1" stop-color="#632d19"/>
        </radialGradient>
        <radialGradient id="m5-cream" cx=".35" cy=".24" r=".8">
          <stop stop-color="#fffadc"/><stop offset=".63" stop-color="#ffdda1"/>
          <stop offset="1" stop-color="#db904e"/>
        </radialGradient>
        <radialGradient id="m5-nose" cx=".42" cy=".2" r=".78">
          <stop stop-color="#ff9c92"/><stop offset=".6" stop-color="#f45862"/>
          <stop offset="1" stop-color="#be2645"/>
        </radialGradient>
        <radialGradient id="m5-cheek">
          <stop stop-color="#ff8378"/><stop offset="1" stop-color="#ff7260" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="m5-tunnel">
          <path d="M32 0H208V146C208 181 32 181 32 146Z"/>
        </clipPath>
        <g id="m5-tuft" fill="url(#m5-grass)">
          <path d="M24 26Q-1 25 0 9Q17 7 24 26"/>
          <path d="M24 26Q8 8 19 0Q32 4 24 26"/>
          <path d="M24 26Q25 6 41 7Q42 23 24 26"/>
        </g>
        <g id="m5-daisy">
          <g fill="#fffef5">
            <ellipse cy="-7" rx="4.8" ry="7"/>
            <ellipse cy="-7" rx="4.8" ry="7" transform="rotate(72)"/>
            <ellipse cy="-7" rx="4.8" ry="7" transform="rotate(144)"/>
            <ellipse cy="-7" rx="4.8" ry="7" transform="rotate(216)"/>
            <ellipse cy="-7" rx="4.8" ry="7" transform="rotate(288)"/>
          </g>
          <circle r="5.6" fill="#f6ac0e"/><circle cy="-1.2" r="4.8" fill="#ffdb2f"/>
          <ellipse cx="-1.5" cy="-2.6" rx="2" ry="1" fill="#fff6ae"/>
        </g>
        <g id="m5-pit">
          <ellipse cx="120" cy="163" rx="108" ry="24" fill="#3b761c" opacity=".33"/>
          <ellipse cx="120" cy="157" rx="105" ry="28" fill="#47842b"/>
          <ellipse cx="120" cy="152" rx="104" ry="28" fill="url(#m5-grass)"/>
          <ellipse cx="120" cy="151" rx="96" ry="29" fill="url(#m5-soil)"/>
          <ellipse cx="120" cy="147" rx="94" ry="27" fill="#ffbf62"/>
          <ellipse cx="120" cy="147" rx="88" ry="24" fill="url(#m5-earth)"/>
          <path d="M49 142Q76 119 157 128" fill="none" stroke="#371c15" opacity=".35" stroke-width="4" stroke-linecap="round"/>
          <g fill="#d58035">
            <ellipse cx="55" cy="167" rx="4" ry="1.5"/>
            <ellipse cx="66" cy="170" rx="2" ry="1"/>
            <ellipse cx="165" cy="171" rx="3" ry="1.2"/>
          </g>
        </g>
        <g id="m5-eye">
          <ellipse rx="9" ry="12" fill="#391d16"/>
          <ellipse cy="-1" rx="8.5" ry="10" fill="#25161b"/>
          <circle cx="-2.8" cy="-5.3" r="3.7" fill="white"/>
          <circle cx="3.7" cy="3" r="1.7" fill="#ffefd3"/>
        </g>
        <g id="m5-paw">
          <ellipse rx="19" ry="14" fill="#64321a" opacity=".52"/>
          <ellipse cy="-4" rx="18" ry="15" fill="url(#m5-cream)"/>
          <path d="M-6 2v5M5 2v5" fill="none" stroke="#c6793b" stroke-linecap="round" stroke-width="2"/>
        </g>
        <g id="m5-buddy">
          <ellipse cx="120" cy="148" rx="53" ry="42" fill="url(#m5-fur)"/>
          <ellipse cx="120" cy="162" rx="33" ry="30" fill="url(#m5-cream)"/>
          <circle cx="73" cy="48" r="18" fill="url(#m5-fur)"/>
          <circle cx="167" cy="48" r="18" fill="url(#m5-fur)"/>
          <circle cx="73" cy="48" r="12" fill="#fa9c7c"/>
          <circle cx="167" cy="48" r="12" fill="#fa9c7c"/>
          <path fill="url(#m5-fur)" d="M109 28Q95 5 130 17Q138 7 149 13Q140 14 138 31Z"/>
          <path fill="url(#m5-fur)" d="M120 20C83 20 55 46 55 86C55 123 86 141 120 141C154 141 185 123 185 86C185 46 157 20 120 20Z"/>
          <ellipse cx="76" cy="98" rx="18" ry="11" fill="url(#m5-cheek)"/>
          <ellipse cx="164" cy="98" rx="18" ry="11" fill="url(#m5-cheek)"/>
          <use href="#m5-eye" x="87" y="78"/><use href="#m5-eye" x="153" y="78"/>
          <ellipse cx="120" cy="105" rx="36" ry="28" fill="url(#m5-cream)"/>
          <path fill="#6c271b" d="M103 105Q120 112 137 105Q135 124 120 124Q105 124 103 105Z"/>
          <path fill="#fc7d73" d="M109 119Q120 109 131 119Q120 129 109 119Z"/>
          <rect x="112" y="108" width="7.5" height="7" rx="2" fill="#fff"/>
          <rect x="120.5" y="108" width="7.5" height="7" rx="2" fill="#fff"/>
          <ellipse cx="120" cy="92" rx="18" ry="12" fill="#b96835" opacity=".44"/>
          <ellipse cx="120" cy="89" rx="18" ry="12" fill="url(#m5-nose)"/>
          <ellipse cx="114" cy="84" rx="5" ry="2.6" fill="#ffe6de"/>
          <use href="#m5-paw" x="77" y="149"/><use href="#m5-paw" x="163" y="149"/>
        </g>
        <path id="m5-star" fill="#ffdb32" stroke="#fffcdb" stroke-width="2.5" stroke-linejoin="round"
          d="M0-17L5-6L17-5L8 3L11 15L0 9L-11 15L-8 3L-17-5L-5-6Z"/>
      </defs>
    </svg>`

  function drawHole(i) {
    const flip = i % 2 ? 'translate(240 0) scale(-1 1)' : ''
    return `<button type="button" class="mole-hole" aria-label="第${i+1}个洞">
      <svg viewBox="0 0 240 198" aria-hidden="true">
        <use href="#m5-pit"/>
        <g clip-path="url(#m5-tunnel)"><g class="mole-rider"><use href="#m5-buddy"/></g></g>
        <g transform="${flip}">
          <use href="#m5-tuft" x="5" y="141"/>
          <use href="#m5-tuft" transform="translate(192 152) scale(.71)"/>
          ${i%3===0 ? '<use href="#m5-daisy" x="27" y="147"/>' : ''}
        </g>
        <g class="mole-prize">
          <use href="#m5-star" transform="translate(120 75) scale(1.6)"/>
          <use href="#m5-star" transform="translate(67 108) rotate(-15)"/>
          <use href="#m5-star" transform="translate(173 108) rotate(15)"/>
        </g>
      </svg>
    </button>`
  }

  window.islandGames[5] = function (api) {
    const {root,level}=api
    const total=[6,8,10][level], holes=[4,6,9][level], dwell=[0,3450,2200][level]
    root.innerHTML=`<div class="mole-field" data-tier="${level}">
      ${parts}
      ${Array.from({length:holes},(_,i)=>drawHole(i)).join('')}
    </div>`
    const field=root.firstElementChild
    const buttons=Array.from(field.querySelectorAll('.mole-hole'))
    let hits=0, current=-1, previous=-1, timer, disposed=false
    const queue=[]

    // Shuffle a complete tour so the mole visits every child’s side of the board.
    function nextHole() {
      if(!queue.length) {
        for(let i=0;i<holes;i++) queue.push(i)
        for(let i=holes-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1))
          ;[queue[i],queue[j]]=[queue[j],queue[i]]
        }
        if(queue[holes-1]===previous) queue.reverse()
      }
      return queue.pop()
    }

    function schedule(fn,ms) {
      clearTimeout(timer)
      timer=api.later(()=>{
        if(!disposed && !document.hidden) fn()
      },ms)
    }
    function hide() {
      clearTimeout(timer)
      const button=buttons[current]
      button.classList.remove('is-up','is-hinted')
      button.setAttribute('aria-label','第'+(current+1)+'个洞')
      previous=current
      current=-1
    }
    function arm() {
      if(dwell) schedule(()=>{
        hide()
        schedule(show,245)
      },dwell)
    }
    function show() {
      current=nextHole()
      const button=buttons[current]
      button.setAttribute('aria-label','小地鼠在第'+(current+1)+'个洞')
      button.classList.add('is-up')
      arm()
    }
    function hint() {
      if(current<0 || disposed)return
      clearTimeout(timer)
      buttons[current].classList.add('is-hinted')
      api.say('点点发光的小地鼠！','hint5')
    }
    function tap(e) {
      const button=e.target.closest('.mole-hole')
      if(disposed || current<0 || !button)return
      if(button!==buttons[current]) {
        button.classList.add('is-empty')
        api.later(()=>button.classList.remove('is-empty'),235)
        api.say('找找小地鼠的粉鼻子',false)
        return
      }
      hide()
      button.classList.add('is-found')
      api.pop(true)
      api.progress(++hits,total)
      api.say(hits===total?'全找到了！':['真棒，换你来！','找到了！','再找一只吧！'][hits%3],false)
      api.later(()=>button.classList.remove('is-found'),390)
      if(hits===total) api.later(()=>{if(!disposed)api.win('找到了'+total+'只小地鼠！')},450)
      else schedule(show,410)
    }
    function moveFocus(e) {
      const index=buttons.indexOf(e.target)
      if(index===-1)return
      const cols=Number(getComputedStyle(field).getPropertyValue('--mole-cols'))
      const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}
      if(!Object.hasOwn(steps,e.key))return
      e.preventDefault()
      buttons[(index+steps[e.key]+holes)%holes].focus({preventScroll:true})
    }
    function visibility() {
      clearTimeout(timer)
      if(document.hidden||disposed||hits===total)return
      if(current<0)show()
      else if(!buttons[current].classList.contains('is-hinted'))arm()
    }
    field.addEventListener('click',tap)
    field.addEventListener('keydown',moveFocus)
    document.addEventListener('visibilitychange',visibility)
    api.hint(hint)
    api.progress(0,total)
    api.say('看见小地鼠，就轻轻点它！','intro5')
    show()
    return ()=>{
      disposed=true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',visibility)
      field.removeEventListener('click',tap)
      field.removeEventListener('keydown',moveFocus)
    }
  }
})()
