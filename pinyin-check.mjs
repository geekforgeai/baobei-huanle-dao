// node pinyin-check.mjs   Optional: SOURCE=1, CASES=tablet,pad,portrait,landscape, SHOTS=0.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const { SOURCE, CASES, SHOTS, CHANNEL = 'chrome' } = process.env
const file = new URL(SOURCE === '1' ? './index.html' : './docs/index.html', import.meta.url)
const out = new URL('./.review/', import.meta.url)
const cases = [['tablet',1024,768],['pad',768,1024],['portrait',390,844],['landscape',844,390]]
  .filter(([name]) => !CASES || CASES.split(',').includes(name))
assert(cases.length, 'No matching CASES')
await mkdir(out, { recursive:true })

async function exercise(browser, name, width, height) {
  const full = name === 'tablet'
  const page = await browser.newPage({ viewport:{width,height}, offline:true, isMobile:true, hasTouch:true })
  const errors = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url().slice(0,120)) })
  const el = selector => page.locator(selector)
  const attr = (s, key) => el(s).getAttribute('data-' + key)
  const shot = tag => SHOTS === '0' ? null : page.screenshot({
    path:fileURLToPath(new URL('py53-' + name + '-' + tag + '.png', out))
  })
  // Use the centre of each moving target, without waiting for a floating balloon to stop.
  async function tap(selector) {
    const target = el(selector)
    await target.waitFor()
    const r = await target.boundingBox()
    assert(r, selector)
    const x = r.x + r.width/2, y = r.y + r.height/2
    assert(await target.evaluate((b,p) => b.contains(document.elementFromPoint(...p)), [x,y]), selector+' blocked')
    await page.touchscreen.tap(x,y)
  }
  async function layout(selector) {
    const clipped = await el(selector).evaluateAll(nodes => nodes.filter(b => {
      const r = b.getBoundingClientRect()
      return !r.width || !r.height || r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1
    }).map(b => b.id || b.className))
    assert.deepEqual(clipped, [], name+' clipped controls')
  }
  const voice = key => page.waitForFunction(k => (document.querySelector('#islandVoice').dataset.playing || '') === k, key)
  const points = (done,total) => page.waitForFunction(expected =>
    document.querySelector('#score').textContent.replace(/\s/g,'') === expected, done+'/'+total)
  const flight = '.py-flight', animal = '.friend-animal', block = '.friend-block'
  const choose = (side, letter) => side+'[data-letter="'+letter+'"]'
  const balloon = key => '.py-balloon[data-sound="'+key+'"]'
  const letters = side => el(side).evaluateAll(btns => btns.map(b => b.dataset.letter || b.dataset.sound))
  async function rotate(id, turn) {
    const before = await el('#score').textContent()
    const size = turn ? {width:height,height:width} : {width,height}
    await page.setViewportSize(size)
    await page.waitForFunction(s => innerWidth === s.width && innerHeight === s.height, size)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.equal(await el('#score').textContent(), before, 'Rotation changed score')
    await layout('#leaveGame,#gameSound,#tipBtn,#againBtn,#gamePrompt,' + (id === 12 ? '.py-balloon,.py-listen' : animal+','+block))
  }
  async function open(id, level) {
    await tap('#openPinyin')
    await el('#pinyinHub').waitFor()
    assert.equal(await el('#pinyinHub [data-card]').count(), 6)
    if (id === 12) await shot('hub')
    await tap('#pinyinHub [data-card="'+id+'"]')
    await el('#startGame').waitFor()
    await el('#sheet [data-level="'+level+'"]').tap()
    await el('#startGame').tap()
    await el('#play[open][data-game="'+id+'"][data-level="'+level+'"]').waitFor()
    await el(id === 12 ? flight : '.friends').waitFor()
  }
  async function trial(id,level,total) {
    await points(0,total)
    await shot(id+'-start')
    await tap('#gameSound')
    await voice('')
    assert.equal(await el('#gameSound').getAttribute('aria-pressed'), 'false')
    assert(await el('#gamePrompt').isDisabled())
    if (id === 12) {
      const key = await attr(flight,'target')
      const wrong = (await letters('.py-balloon')).find(k => k !== key)
      await tap(balloon(wrong))
      await rotate(id,true)
      assert.equal(await attr(flight,'target'), key)
      await tap('#tipBtn')
      await el(balloon(key)+'.is-hint').waitFor()
      await voice('')
      await tap('#gameSound')
      await tap('.py-listen')
      await voice('py_'+key)
      await points(0,total)
      await tap(balloon(key))
    } else {
      const [key,wrong] = await letters(animal)
      await tap(choose(animal,key))
      await rotate(id,true)
      await el(choose(animal,key)+'[aria-pressed=true]').waitFor()
      await tap(choose(block,wrong))
      await tap('#tipBtn')
      await el(choose(block,key)+'.is-hint').waitFor()
      await voice('')
      await tap('#gameSound')
      await tap(choose(animal,key))
      await voice('py_'+key)
      await points(0,total)
      await tap(choose(block,key))
    }
    await points(1,total)
    await rotate(id,false)
    await tap('#againBtn')
    await points(0,total)
    // A delayed callback from the previous game may not advance the new one.
    await page.waitForTimeout(1100)
    await points(0,total)
    if (id === 12) assert.equal(await attr(flight,'step'),'0')
    else assert.equal(await el(animal+':disabled').count(),0)
  }
  async function balloons(level,total) {
    const pool = ['aoe','iuv','aoeiuv'][level]
    const seen = new Set()
    for (let i=0; i<total; ++i) {
      await el(flight+'[data-step="'+i+'"]').waitFor()
      const key = await attr(flight,'target')
      const list = await letters('.py-balloon')
      assert.equal(list.length,level+2)
      assert.equal(new Set(list).size,list.length)
      assert(list.includes(key) && list.every(k => pool.includes(k)))
      seen.add(key)
      await tap('.py-listen')
      await voice('py_'+key)
      await tap(balloon(key))
      await points(i+1,total)
    }
    assert.deepEqual(seen,new Set(pool))
  }
  async function friends(level,total) {
    const seen = new Set()
    let done = 0
    for (const set of [1,2]) {
      await el('.friends[data-set="'+set+'"]').waitFor()
      const list = await letters(animal)
      assert.equal(list.length,level+2)
      assert.equal(new Set(list).size,list.length)
      assert.deepEqual(new Set(list),new Set(await letters(block)))
      for (const k of list) {
        seen.add(k)
        const [left,right] = (done % 2 ? [block,animal] : [animal,block]).map(side => choose(side,k))
        await tap(left)
        await voice('py_'+k)
        await tap(right)
        await points(++done,total)
        if (done % list.length) assert(await el(left).isDisabled() && await el(right).isDisabled())
      }
    }
    for (const k of ['bpmf','dtnl','bpmfdtnl'][level]) assert(seen.has(k),'missing '+k)
  }
  try {
    await page.goto(file.href)
    if (full) {
      const broken = await page.evaluate(async () => {
        const ctx = new OfflineAudioContext(1,24000,24000), missing = []
        for (const letter of 'aoeiuvbpmfdtnl') {
          const key = 'py_'+letter
          try {
            const bytes = Uint8Array.from(atob(window.islandClips[key]), c => c.charCodeAt(0))
            const buf = await ctx.decodeAudioData(bytes.buffer)
            if (!buf.getChannelData(0).some(x => Math.abs(x) > .01)) missing.push(key)
          } catch { missing.push(key) }
        }
        return missing
      })
      assert.deepEqual(broken, [], 'Missing or silent pinyin clips')
    }
    for (const id of [12,13]) {
      const first = full ? 0 : 2
      await open(id,first)
      for (let level=first; level<=2; level++) {
        const total = id === 12 ? 4+level : 4+level*2
        await points(0,total)
        if (level === first) await trial(id,level,total)
        if (!full) break
        if (level === 2) await shot(id+'-challenge')
        await (id === 12 ? balloons : friends)(level,total)
        await el('#victory').waitFor()
        assert.equal(await el('#play').getAttribute('data-level'),String(level))
        if (level < 2) await el('#nextBtn').tap()
        else await el('#homeBtn').tap()
      }
      if (!full) {
        await tap('#leaveGame')
        await el('#close').tap()
        await tap('#pyBack')
      }
      await el('#openPinyin').waitFor()
    }
    await page.reload()
    assert.equal(await el('#count').textContent(),'2')
    await tap('#stars')
    await el('.book-stats').waitFor()
    const counts = await el('.book-stats b').allTextContents()
    assert.deepEqual(counts.map(s => s.replace(/\s/g,'')),['2/18',full?'6/54':'0/54'])
    for (const id of [12,13]) assert.equal(await el('#sheet [data-card="'+id+'"] .bead.lit').count(),full?3:0)
    await shot('album')
    assert.deepEqual(errors,[])
    console.log(name,full?'six levels and stars':'rotation, sound and restart','offline OK')
  } catch (err) {
    console.error(name,errors,await el('#score').textContent().catch(()=>null))
    await shot('failure').catch(()=>{})
    throw err
  } finally { await page.close() }
}
const browser = await chromium.launch({ channel:CHANNEL, headless:true })
try { for (const item of cases) await exercise(browser,...item) }
finally { await browser.close() }
