'use strict'
;(()=>{
  // Only game records, largest first when writing. Never enumerate other site data.
  const names=['art','lobby','race','extras','library']
  const key=name=>'happy-island.'+name+'.v1'
  const defaults={lobby:{},extras:{cards:[],badges:[]},race:{unlocked:[0],car:0},art:[],library:{favorites:[],recent:[]}}
  const limit=12*1024*1024
  const pngPrefix='data:image/png;base64,'
  const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k)
  const unique=items=>[...new Set(items)]
  const record=v=>v!==null && typeof v==='object' && !Array.isArray(v)
  const car=n=>Number.isInteger(n)&&n>=0&&n<4
  const game=n=>Number.isInteger(n)&&n>=0&&n<18
  const extra=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(s)
  const maxFavorites=18+4096
  function check(ok){
    if(!ok)throw new Error('Invalid backup')
  }
  function progress(data,expanded,fromFile){
    check(record(data))
    const list=(k,max,valid)=>{
      if(!fromFile&&!own(data,k))return []
      const values=data[k]
      check(Array.isArray(values))
      if(fromFile)check(values.length<=max&&values.every(valid))
      return unique(values.filter(valid))
    }
    const count=expanded?4096:18
    const cards=list('cards',count,expanded?extra:game)
    const badges=list('badges',count*3,b=>{
      if(typeof b!=='string')return false
      return expanded?/^[a-z][a-z0-9-]{0,47}:[012]$/.test(b):/^(?:[0-9]|1[0-7])-[012]$/.test(b)
    })
    const earned=badges.map(b=>expanded?b.slice(0,-2):Number(b.slice(0,-2)))
    const all=unique([...cards,...earned])
    check(all.length<=count)
    return {cards:all,badges}
  }
  function cleanLibrary(library){
    // Backups from before 6.5 have no library. Keep dormant extension IDs.
    if(library===undefined)return defaults.library
    check(record(library))
    const list=(items,max)=>{
      check(Array.isArray(items)&&items.length<=max&&items.every(id=>game(id)||extra(id)))
      return unique(items)
    }
    return {favorites:list(library.favorites,maxFavorites),recent:list(library.recent,6)}
  }
  function validPicture(src){
    if(typeof src!=='string'||!src.startsWith(pngPrefix))return false
    const data=src.slice(pngPrefix.length)
    if(data.length<60||data.length%4!==0||/[^A-Za-z0-9+/=]/.test(data))return false
    // Bound memory before decoding. The painting canvas is 1200 by 900.
    const bytes=atob(data.slice(0,32))
    if(bytes.slice(0,16)!=='\x89PNG\r\n\x1a\n\0\0\0\rIHDR')return false
    const dimensions=new DataView(Uint8Array.from(bytes.slice(16),c=>c.charCodeAt(0)).buffer)
    const w=dimensions.getUint32(0),h=dimensions.getUint32(4)
    return w>0&&h>0&&w<=2048&&h<=2048&&w*h<=2100000&&
      atob(data.slice(-24)).endsWith('\0\0\0\0IEND\xae\x42\x60\x82')
  }
  function clean(data,fromFile=false){
    const {lobby,extras,race,art}=data
    const base=progress(lobby,false,fromFile)
    for(const k of ['sound','voice','motion']){
      if(own(lobby,k)){
        check(typeof lobby[k]==='boolean')
        base[k]=lobby[k]
      }else if(k!=='motion'){
        check(!fromFile)
        base[k]=true
      }
    }
    check(record(race)&&Array.isArray(race.unlocked)&&race.unlocked.every(car))
    const unlocked=unique([0,...race.unlocked])
    const selected=fromFile?race.car:(race.car??0)
    check(car(selected)&&unlocked.includes(selected))
    check(Array.isArray(art)&&art.length<=6&&art.every(validPicture))
    return {lobby:base,extras:progress(extras,true,fromFile),race:{unlocked,car:selected},
      art:unique(art),library:cleanLibrary(data.library)}
  }
  function snapshot(){
    const raw={},data={}
    for(const name of names){
      raw[name]=localStorage.getItem(key(name))
      data[name]=raw[name]===null?defaults[name]:JSON.parse(raw[name])
    }
    return {raw,data:clean(data)}
  }
  async function readBackup(file){
    check(file.size>0&&file.size<=limit)
    const data=JSON.parse(await file.text())
    check(record(data)&&data.format==='happy-island'&&data.version===1)
    check(typeof data.createdAt==='string'&&Number.isFinite(Date.parse(data.createdAt)))
    const save=clean(data,true)
    for(const src of save.art){
      const image=new Image()
      image.src=src
      await image.decode()
    }
    return save
  }
  function merge(local,source){
    const add=(left,right)=>unique([...left,...right])
    const stars=(left,right)=>({cards:add(left.cards,right.cards),badges:add(left.badges,right.badges)})
    const art=add(local.art,source.art)
    const data={
      lobby:{...source.lobby,...stars(local.lobby,source.lobby)},
      extras:stars(local.extras,source.extras),
      race:{unlocked:add(local.race.unlocked,source.race.unlocked),car:source.race.car},
      library:{
        favorites:add(local.library.favorites,source.library.favorites),
        recent:add(local.library.recent,source.library.recent).slice(0,6)
      },
      art:art.slice(0,6)
    }
    check(data.extras.cards.length<=4096&&data.library.favorites.length<=maxFavorites)
    return {data,skipped:art.length-data.art.length}
  }
  function apply(raw,data){
    const written=[]
    try{
      // The album is usually the largest record. Fail early if space is tight.
      for(const name of names){
        const next=JSON.stringify(data[name])
        if(raw[name]===next)continue
        localStorage.setItem(key(name),next)
        written.push(name)
      }
    }catch{
      let restored=true
      for(const name of written.reverse()){
        try{
          if(raw[name]===null)localStorage.removeItem(key(name))
          else localStorage.setItem(key(name),raw[name])
        }catch{restored=false}
      }
      return restored?'没能写入，原存档已保留。请检查浏览器存储权限和剩余空间。':'写入中断，部分内容可能已合并。请保留备份文件，稍后重新导入。'
    }
  }
  function download(data){
    const createdAt=new Date().toISOString()
    const file=new Blob([JSON.stringify({format:'happy-island',version:1,createdAt,...data})],{type:'application/json'})
    check(file.size<=limit)
    const link=document.createElement('a')
    link.href=URL.createObjectURL(file)
    link.download='宝贝欢乐岛-存档-'+createdAt.slice(0,19).replace(/[T:]/g,'-')+'.json'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }

  const icons={
    out:'M12 15V3M7 8L12 3L17 8M4 14V19Q4 21 6 21H18Q20 21 20 19V14',
    in:'M12 3V15M7 10L12 15L17 10M4 14V19Q4 21 6 21H18Q20 21 20 19V14',
    box:'M4 9H20V20H4ZM3 4H21V9H3ZM10 13H14',
    close:'M6 6L18 18M6 18L18 6'
  }
  const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
  function open(){
    const dlg=document.createElement('dialog')
    dlg.id='backupDialog'
    dlg.setAttribute('aria-labelledby','backupTitle')
    dlg.innerHTML=`
      <div class="window">
        <header><span></span><h2 id="backupTitle">存档备份</h2>
          <button id="closeBackup" class="round" aria-label="返回小岛设置" autofocus>${icon('close')}</button>
        </header>
        <p id="backupCaption"></p>
        <div id="backupTotals"></div>
        <div id="backupMain" class="backupActions">
          <button id="exportSave">${icon('out')}导出存档</button>
          <button id="importSave">${icon('in')}导入存档</button>
          <input id="saveFile" type="file" accept=".json,application/json" hidden>
        </div>
        <section id="backupPreview" hidden>
          <p id="backupMerge"></p>
          <p id="backupOverflow" hidden></p>
          <div class="backupActions">
            <button id="cancelImport">取消</button>
            <button id="confirmImport">确认合并</button>
          </div>
        </section>
        <p id="backupStatus" role="status"></p>
      </div>`
    const get=id=>dlg.querySelector('#'+id)
    const input=get('saveFile'),preview=get('backupPreview'),status=get('backupStatus')
    const main=get('backupMain'),exportBtn=get('exportSave'),importBtn=get('importSave')
    const totals=data=>[data.lobby.cards.length+data.extras.cards.length,
      data.lobby.badges.length+data.extras.badges.length,data.race.unlocked.length,data.art.length]
    const labels=['探索星','通关星','赛车','画作']
    let current=null,pending=null
    function message(text,error=false){
      status.textContent=text
      status.dataset.error=String(error)
    }
    function overview(local,next){
      get('backupCaption').textContent=next?'合并前 → 合并后':'本机已保存的进度'
      const after=next&&totals(next)
      get('backupTotals').innerHTML=totals(local).map((n,i)=>
        '<span><b>'+n+(after?' → '+after[i]:'')+'</b>'+labels[i]+'</span>').join('')
    }
    function reset(){
      pending=null
      preview.hidden=true
      main.hidden=false
      input.value=''
      try{
        current=snapshot()
        overview(current.data)
        exportBtn.disabled=importBtn.disabled=false
        message('备份也包含收藏和最近玩过。换设备或网址前，先导出到「文件」。')
      }catch{
        current=null
        get('backupCaption').textContent=''
        get('backupTotals').replaceChildren()
        exportBtn.disabled=importBtn.disabled=true
        message('无法读取本机存档。请检查浏览器的存储权限和已有存档。',true)
      }
    }
    get('closeBackup').onclick=()=>dlg.close()
    dlg.onclose=()=>dlg.remove()
    exportBtn.onclick=()=>{
      try{
        const latest=snapshot()
        overview(latest.data)
        download(latest.data)
        message('请在下载列表里找到存档，保存到「文件」。备份含画作，请妥善保管。')
      }catch{message('导出失败，请检查本机存档和浏览器权限。',true)}
    }
    importBtn.onclick=()=>input.click()
    input.onchange=async()=>{
      const file=input.files[0]
      if(!file)return
      importBtn.disabled=exportBtn.disabled=true
      message('正在核对存档…')
      try{
        const source=await readBackup(file)
        if(!dlg.open)return
        current=snapshot()
        const {data,skipped}=merge(current.data,source)
        pending=data
        overview(current.data,pending)
        get('backupMerge').textContent='保留已有星星、赛车、画作和收藏。最近玩过优先保留本机记录，最多 6 款。声音、讲解、动画和当前赛车按备份恢复。确认后会刷新大厅。'
        const warning=get('backupOverflow')
        warning.hidden=!skipped
        warning.textContent=skipped?'画册最多 6 幅。保留本机画作，将跳过 '+skipped+' 幅备份画作。':''
        main.hidden=true
        preview.hidden=false
        message('')
        get('cancelImport').focus()
      }catch{
        input.value=''
        exportBtn.disabled=importBtn.disabled=false
        message(file.size>limit?'备份文件超过 12 MB，请重新选择。':'未能读取备份。请选择本游戏导出的完整 JSON 存档。',true)
      }
    }
    get('cancelImport').onclick=()=>{reset();importBtn.focus()}
    get('confirmImport').onclick=()=>{
      if(!pending)return
      try{
        // Another tab might have collected a star while this preview was open.
        if(names.some(name=>localStorage.getItem(key(name))!==current.raw[name])){
          reset()
          return message('本机进度刚刚有变化。请重新选择备份，核对后再合并。',true)
        }
        const error=apply(current.raw,pending)
        if(error){reset();message(error,true);return}
        pending=null
        message('合并成功，正在打开大厅…')
        location.reload()
      }catch{message('无法完成合并，请检查存储权限后重试。',true)}
    }
    document.body.append(dlg)
    reset()
    dlg.showModal()
  }
  window.mountIslandBackup=container=>{
    const button=document.createElement('button')
    button.id='openBackup'
    button.innerHTML=icon('box')+'备份存档'
    button.onclick=open
    container.replaceChildren(button)
  }
})()
