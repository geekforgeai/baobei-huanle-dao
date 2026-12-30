// Export a real file from a disposable context, then restore it in a different one.
// SOURCE=1 checks the development page. CHANNEL=webkit runs the touch tests on WebKit.
import assert from 'node:assert/strict'
import {buffer} from 'node:stream/consumers'
import {chromium,webkit} from 'playwright-core'

const {CHANNEL='chrome',SOURCE}=process.env
const url=new URL(SOURCE==='1'?'./index.html':'./宝贝欢乐岛.html',import.meta.url)
const browser=await (CHANNEL==='webkit'?webkit.launch():chromium.launch({channel:CHANNEL}))
const keys=['lobby','race','art','extras','library']
const backupKey='happy-island'
const keep='do-not-export-this-value'
const downloaded={name:'save.json',mimeType:'application/json'}
const source={
  lobby:{cards:[0,8,17],badges:['0-1','8-0','17-2'],sound:false,voice:false,motion:false},
  race:{unlocked:[0,2],car:2},
  extras:{cards:['count-apples'],badges:['count-apples:0']},
  library:{favorites:[0,'count-apples',17],recent:['count-apples',17,8,0,4]}
}
const current={
  lobby:{cards:[0,6],badges:['0-1','6-0'],sound:true,voice:true,motion:true},
  race:{unlocked:[0,1],car:1},
  extras:{cards:['old-game','count-apples'],badges:['old-game:0','count-apples:1']},
  library:{favorites:['old-game',0],recent:[6,'count-apples',0,'old-game']}
}

async function test(label,scenario){
  const ctx=await browser.newContext({acceptDownloads:true,offline:true,hasTouch:true,
    isMobile:true,viewport:{width:1024,height:768},reducedMotion:'reduce'})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request')})
  const el=s=>p.locator(s)
  const tap=s=>el(s).tap()
  async function seed(save){
    await p.evaluate(({save,keep})=>{
      for(const [name,value] of Object.entries(save)){
        localStorage.setItem('happy-island.'+name+'.v1',JSON.stringify(value))
      }
      localStorage.setItem('unrelated',keep)
    },{save,keep})
    await p.reload()
  }
  async function read(){
    return p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,
      JSON.parse(localStorage.getItem('happy-island.'+k+'.v1'))])),keys)
  }
  async function open(){
    await tap('#settings')
    await tap('#openBackup')
    await el('#backupDialog[open]').waitFor()
  }
  async function preview(file=downloaded){
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),tap('#importSave')])
    assert.equal(await picker.element().getAttribute('id'),'saveFile')
    await picker.setFiles(file)
    await el('#backupPreview').waitFor()
    await el('#confirmImport:enabled').waitFor()
    const overflow=await el('#backupDialog').evaluate(d=>d.scrollWidth-d.clientWidth)
    assert(overflow<3,'Horizontal overflow in backup dialog')
  }
  async function accept(){
    await Promise.all([p.waitForEvent('load'),tap('#confirmImport')])
    await el('#settings').waitFor()
    assert.equal(await p.evaluate(()=>localStorage.getItem('unrelated')),keep)
  }
  try{
    await p.goto(url.href)
    assert.equal(await p.evaluate(()=>localStorage.length),0)
    await scenario({p,el,tap,seed,read,open,preview,accept})
    assert.deepEqual(errors,[])
    console.log(CHANNEL,label,'OK')
  }catch(error){
    if(errors.length)console.error(label,errors)
    throw error
  }finally{await ctx.close()}
}

function sameItems(a,b){
  assert.deepEqual([...a].sort(),[...b].sort())
}
let drawings,backup
try{
  await test('export only game data',async({p,tap,open,seed})=>{
    // Two differently coloured full-size paintings, plus compact album fixtures.
    drawings=await p.evaluate(()=>Array.from({length:8},(_,i)=>{
      const canvas=document.createElement('canvas')
      canvas.width=i<2?1200:24;canvas.height=i<2?900:18
      const c=canvas.getContext('2d')
      c.fillStyle='hsl('+i*40+',70%,60%)'
      c.fillRect(0,0,canvas.width,canvas.height)
      return canvas.toDataURL('image/png')
    }))
    source.art=drawings.slice(0,2)
    current.art=drawings.slice(1,3)
    await seed(source)
    await open()
    const [file]=await Promise.all([p.waitForEvent('download'),tap('#exportSave')])
    assert.match(file.suggestedFilename(),/\.json$/i)
    downloaded.buffer=await buffer(await file.createReadStream())
    assert(!downloaded.buffer.includes(keep),'Exported unrelated storage')
    backup=JSON.parse(downloaded.buffer.toString('utf8').replace(/^\uFEFF/,''))
    assert.equal(backup.format,backupKey)
    assert.equal(backup.version,1)
    assert(Number.isFinite(Date.parse(backup.createdAt)))
    for(const k of keys)assert.deepEqual(backup[k],source[k],k)
  })

  await test('fresh browser and repeated import',async({seed,read,open,preview,accept})=>{
    await seed({})
    for(let i=0;i<2;i++){
      await open()
      await preview()
      await accept()
      assert.deepEqual(await read(),source)
    }
  })

  await test('pre-6.5 backup preserves the local library',async({seed,read,open,preview,accept})=>{
    const older={...backup}
    delete older.library
    await seed(current)
    await open()
    await preview({...downloaded,buffer:Buffer.from(JSON.stringify(older))})
    await accept()
    const result=await read()
    assert.deepEqual(result.library,current.library)
    assert(result.lobby.cards.includes(17))
  })

  await test('preview, cancel, merge and restore after reload',async({p,el,tap,seed,read,open,preview,accept})=>{
    await seed(current)
    await p.setViewportSize({width:768,height:1024})
    await open()
    await preview()
    assert.deepEqual(await el('#backupTotals b').allTextContents(),
      ['4 → 6','4 → 7','2 → 3','2 → 3'])
    assert.deepEqual(await read(),current)
    await tap('#cancelImport')
    await el('#backupPreview').waitFor({state:'hidden'})
    assert.deepEqual(await read(),current)
    await preview()
    await accept()
    const result=await read()
    sameItems(result.lobby.cards,[0,6,8,17])
    sameItems(result.lobby.badges,['0-1','6-0','8-0','17-2'])
    for(const k of ['sound','voice','motion'])assert.equal(result.lobby[k],false)
    sameItems(result.race.unlocked,[0,1,2])
    assert.equal(result.race.car,2)
    sameItems(result.art,drawings.slice(0,3))
    sameItems(result.extras.cards,['old-game','count-apples'])
    sameItems(result.extras.badges,['old-game:0','count-apples:0','count-apples:1'])
    assert.deepEqual(result.library.favorites,['old-game',0,'count-apples',17])
    assert.deepEqual(result.library.recent,[6,'count-apples',0,'old-game',17,8])
    assert.equal(await el('#sound').getAttribute('aria-pressed'),'false')
    await tap('#stars')
    assert.equal(await el('#sheet [data-card="17"] .lit').count(),1)
    await tap('#sheet [data-card="8"]')
    await tap('#startGame')
    await tap('.paint-album')
    assert.equal(await el('.paint-thumb').count(),3)
    await tap('.paint-close')
    await tap('#leaveGame')
    await tap('#close')
    await tap('#stars')
    await tap('#sheet [data-card="6"]')
    await tap('#startGame')
    await el('.race-game[data-car="2"][data-unlocked="3"]').waitFor()
  })

  await test('invalid files, no writes or leftover confirmation',async({el,seed,read,open})=>{
    await seed(current)
    await open()
    const invalid=['{invalid', {...backup,version:999},
      {...backup,format:'foreign'}, {...backup,lobby:{...source.lobby,badges:['18-3']}},
      {...backup,race:{unlocked:[0,1,99],car:1}},
      {...backup,extras:{cards:['bad/id'],badges:[]}},
      {...backup,library:null},
      {...backup,library:{favorites:['bad/id'],recent:[]}},
      {...backup,library:{favorites:[18],recent:[]}},
      {...backup,library:{favorites:[],recent:[0,1,2,3,4,5,6]}},
      {...backup,library:{favorites:[],recent:['0']}},
      {...backup,art:['data:image/png;base64,AAAA']}]
    for(const item of invalid){
      await el('#saveFile').setInputFiles({...downloaded,
        buffer:Buffer.from(typeof item==='string'?item:JSON.stringify(item))})
      await el('#backupStatus[data-error="true"]').waitFor()
      assert(await el('#confirmImport').isHidden()||await el('#confirmImport').isDisabled())
      assert.deepEqual(await read(),current)
    }
  })

  await test('full album keeps all six existing paintings',async({p,el,seed,read,open,preview,accept})=>{
    const existing=drawings.slice(2)
    await seed({...current,art:existing})
    await p.setViewportSize({width:320,height:568})
    await open()
    await preview()
    assert.match(await el('#backupOverflow').textContent(),/跳过\s*2\s*幅/)
    await accept()
    assert.deepEqual((await read()).art,existing)
  })

  await test('do not overwrite progress changed since preview',async({p,tap,el,seed,read,open,preview})=>{
    await seed(current)
    await open()
    await preview()
    const changed={...current.lobby,cards:[0,6,11]}
    await p.evaluate(save=>localStorage.setItem('happy-island.lobby.v1',JSON.stringify(save)),changed)
    await tap('#confirmImport')
    await el('#backupStatus[data-error="true"]').waitFor()
    assert.deepEqual(await read(),{...current,lobby:changed})
  })

  await test('quota error on library rolls back the entire import',async({p,tap,el,seed,read,open,preview})=>{
    await seed(current)
    await open()
    await preview()
    await p.evaluate(()=>{
      const write=Storage.prototype.setItem
      window.libraryWrites=0
      Storage.prototype.setItem=function(key,value){
        if(key==='happy-island.library.v1'&&++window.libraryWrites===1)
          throw new DOMException('Space exhausted','QuotaExceededError')
        return write.call(this,key,value)
      }
    })
    await tap('#confirmImport')
    await el('#backupStatus[data-error="true"]').waitFor()
    assert.equal(await p.evaluate(()=>window.libraryWrites),1)
    assert.deepEqual(await read(),current)
  })

  await test('denied storage disables import and export',async({p,el,tap,open})=>{
    await p.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}})
    })
    await p.reload()
    await open()
    await el('#backupStatus[data-error="true"]').waitFor()
    for(const id of ['#exportSave','#importSave'])assert(await el(id).isDisabled())
    await tap('#closeBackup')
    await tap('#close')
    await tap('#openPinyin')
    await el('#pinyinHub').waitFor()
  })
}finally{await browser.close()}
