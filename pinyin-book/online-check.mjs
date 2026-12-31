// Test the published pages at the Makers root and at the GitHub Pages project path.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {chromium,webkit} from 'playwright-core'

const channel=process.env.CHANNEL||'chrome'
const sites=[['dist','/'],['docs','/baobei-huanle-dao/']]
const pages=new Map()
// To test the next book without overwriting the published site, use the offline
// handoff with the same home link that bundle.mjs adds for hosting.
const preview=process.argv.includes('--preview')?
  readFileSync(new URL('../传到iPad/魔法拼音书-6.6.4.4-三十八音试玩版.html',import.meta.url),'utf8')
    .replace('<head>','<head>\n<meta name="island-home" content="../">'):null
for(const [folder,prefix] of sites){
  for(const path of ['','pinyin-book/']){
    pages.set(prefix+path,path&&preview?preview:readFileSync(new URL('../'+folder+'/'+path+'index.html',import.meta.url)))
  }
}
// Restore external art and check both pages against the single-file builds.
const images=new Map()
function restoreArt(path,ext){
  const data=readFileSync(new URL('../dist'+path,import.meta.url))
  images.set(path,{data,ext})
  return 'data:image/'+ext+';base64,'+data.toString('base64')
}
const home=pages.get('/').toString('utf8').replace(
  /src="(\/meadow-[a-f0-9]{16}\.(webp|png))"/g,(_,path,ext)=>'src="'+restoreArt(path,ext)+'"')
if(!preview){
  assert.equal(images.size,1)
  const expected=pages.get('/baobei-huanle-dao/').toString('utf8').replace(
    'content="games/catalog.json"','content="https://games.zjxlink.cn/catalog.json"')
  assert.ok(home===expected,'Makers lobby differs from Pages')
  const restored=pages.get('/pinyin-book/').toString('utf8').replace(
    /url\("(\/pinyin-book\/art-[a-f0-9]{16}\.(webp|png))"\)/g,(_,path,ext)=>
      'url("'+restoreArt(path,ext)+'")')
  assert.equal(images.size,9)
  assert.ok(restored===pages.get('/baobei-huanle-dao/pinyin-book/').toString('utf8'),'Makers book differs from Pages')
}
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const art=images.get(path)
  if(art)return res.writeHead(200,{'Content-Type':'image/'+art.ext}).end(art.data)
  const data=pages.get(path.replace(/index\.html$/,''))
  if(!data)return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(data)
})
await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port
let browser
try{
  browser=await (channel==='webkit'?webkit.launch():chromium.launch({channel,headless:true}))
  for(const [folder,prefix] of sites){
    for(const [width,height] of [[1024,768],[844,390],[390,844]]){
      const label=[channel,folder,width+'x'+height].join(' ')
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
      const errors=[]
      page.setDefaultTimeout(9000)
      page.on('pageerror',e=>errors.push(e.message))
      page.on('response',res=>{if(res.status()>=400)errors.push('HTTP '+res.status()+' '+res.url().slice(0,120))})
      await page.route('**/*',route=>{
        const url=new URL(route.request().url())
        if(url.href==='https://games.zjxlink.cn/catalog.json'||url.href===origin+prefix+'games/catalog.json'){
          return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{schema:1,games:[]}})
        }
        if(url.origin===origin||url.protocol==='data:'||url.protocol==='blob:')return route.continue()
        errors.push('Unexpected request '+url.origin+url.pathname)
        return route.abort()
      })
      const el=selector=>page.locator(selector)
      const tap=selector=>el(selector).tap()
      async function checkHits(selector,count){
        await el(selector).first().waitFor()
        assert.equal(await el(selector).count(),count,label+' '+selector)
        const blocked=await el(selector).evaluateAll(nodes=>nodes.filter(node=>{
          const r=node.getBoundingClientRect()
          if(!r.width||!r.height||r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)return true
          const samples=node.id==='pyMagicBook'?[.25,.5,.75]:[.5]
          return samples.some(x=>!node.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height/2)))
        }).map(node=>node.id||node.getAttribute('aria-label')))
        assert.deepEqual(blocked,[],label+' blocked or clipped '+selector)
      }

      await page.goto(origin+prefix)
      await page.locator('#meadow').evaluate(img=>img.decode())
      await tap('#openPinyin')
      await checkHits('.py-door',6)
      await checkHits('#pyMagicBook',1)
      if(process.env.SHOTS&&folder==='dist')await page.screenshot({path:'.review/663/'+channel+'-hub-'+width+'.png'})
      await tap('#pyMagicBook')
      await el('#catalog .unit').first().waitFor()
      assert.ok((await page.title()).includes('6.6.4.4'),label)
      assert.equal(await el('#catalog .tile').count(),63,label)
      assert.equal(await el('#catalog .tile.pending').count(),25,label)
      await checkHits('#catalog [data-unit]',38)
      await checkHits('#resume',1)
      assert.equal(new URL(page.url()).pathname.replace(/index\.html$/,''),prefix+'pinyin-book/',label)
      await tap('#settings')
      await tap('#bookHelp')
      await tap('#gotIt')
      for(const id of ['v','g','zh','ei','ui','ao','ou','iu','ie','ve','er']){
        await tap('[data-unit="'+id+'"]')
        await checkHits('#read .cue',1)
        await checkHits('#read .gem',3)
        await checkHits('#read .visual-word',1)
        if(id==='g')assert.equal(await el('#read .gem').first().textContent(),'ɡ')
        if(id==='ve'){
          await tap('[data-tab=write]')
          await checkHits('#write [data-example]',5)
          await checkHits('#writeDemo',1)
        }
        await tap('#back')
      }
      await tap('[data-unit="sh"]')
      await checkHits('#listen',1)
      await tap('#listen')
      await el('#listen.readDone').waitFor()
      await tap('#back')
      await el('#catalog').waitFor()
      await tap('#back')
      await el('#home').waitFor()
      assert.equal(new URL(page.url()).pathname.replace(/index\.html$/,''),prefix,label)
      await tap('#openPinyin')
      await tap('.py-door[data-card="12"]')
      await el('#popup[open] #startGame').waitFor()
      assert.deepEqual(errors,[],label)
      console.log(label,'book, read, return and original pinyin game card OK')
      await page.close()
    }
  }
}finally{
  await browser?.close()
  server.close()
}
