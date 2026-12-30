'use strict'
// The deployment owns the catalog URL. Entries can name files only inside
// the matching ID/version directory. No search parameters or saved URLs.
window.setupIslandExtensions = function setupIslandExtensions(prefs,storageFailed){
  const storageKey='happy-island.extras.v1'
  const identifier=/^[a-z][a-z0-9-]{0,47}$/
  const areas=['forest','castle','park','studio','family','pinyin']
  const entries=new Map(), cards=new Set(), badges=new Set()
  const isId=value=>typeof value==='string' && identifier.test(value)

  // Keep dormant IDs too. Unpublishing a game must never erase its awards.
  function merge(){
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null')
    if(Array.isArray(saved?.cards))for(const id of saved.cards)if(isId(id))cards.add(id)
    if(Array.isArray(saved?.badges))for(const badge of saved.badges){
      if(typeof badge!=='string'||!/^[a-z][a-z0-9-]{0,47}:[012]$/.test(badge))continue
      cards.add(badge.slice(0,-2)); badges.add(badge)
    }
  }
  function refresh(){
    try{merge()}catch{ /* Private browsing or invalid data. */ }
  }
  refresh()
  function record(id,level){
    if(!entries.has(id))return
    cards.add(id)
    if(level!==undefined)badges.add(id+':'+level)
    try{
      refresh()
      localStorage.setItem(storageKey,JSON.stringify({cards:[...cards],badges:[...badges]}))
    }catch{storageFailed()}
  }
  const ids=area=>[...entries.values()].filter(item=>!area||item.area===area).map(item=>item.id)
  const passed=(id,level)=>badges.has(id+':'+level)
  function counts(){
    let found=0,won=0
    for(const id of entries.keys()){
      if(cards.has(id))found++
      for(let level=0;level<3;level++)if(passed(id,level))won++
    }
    return {found,won}
  }

  // Cap responses even if a server omits the Content-Length header.
  async function download(url,kind,limit,controller=new AbortController()){
    const timer=setTimeout(()=>controller.abort(),kind==='game'?12000:5000)
    try{
      const res=await fetch(url,{cache:kind==='catalog'?'no-store':'default',
        signal:controller.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
      const type=(res.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()
      const types={catalog:['application/json'],game:['text/html'],cover:['image/png','image/webp','image/jpeg'],voice:['audio/mpeg']}
      if(!res.ok||!types[kind].includes(type)||Number(res.headers.get('content-length'))>limit){
        controller.abort()
        throw Error('Invalid '+kind)
      }
      const chunks=[]
      let size=0
      if(res.body?.getReader){
        const reader=res.body.getReader()
        while(true){
          const {done,value}=await reader.read()
          if(done)break
          size+=value.byteLength
          if(size>limit){controller.abort();throw Error('File too large')}
          chunks.push(value)
        }
      }else chunks.push(await res.arrayBuffer())
      const blob=new Blob(chunks,{type})
      if(!blob.size||blob.size>limit)throw Error('Invalid file size')
      return kind==='game'||kind==='catalog'?await blob.text():blob
    }finally{clearTimeout(timer)}
  }

  const short=(s,n)=>typeof s==='string' && s.trim().length>0 && s.length<=n && !/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(s)
  function parse(item,root){
    if(!item || !isId(item.id) || !areas.includes(item.area))return
    if(item.enabled!==undefined && item.enabled!==true)return
    if(!short(item.name,12)||!short(item.rule,96))return
    if(typeof item.version!=='string'||!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(item.version))return
    const base=new URL(item.id+'/'+item.version+'/',root)
    const asset=(name,ext)=>{
      if(name===undefined)return null
      if(typeof name!=='string'||!/^[a-zA-Z0-9_-]{1,64}\.[a-z0-9]{3,4}$/.test(name)||!ext.test(name))throw Error('Invalid asset name')
      return new URL(name,base)
    }
    return {id:item.id,area:item.area,name:item.name.trim(),rule:item.rule.trim(),version:item.version,
      url:new URL('index.html',base),cover:asset(item.cover,/\.(png|webp|jpg|jpeg)$/),
      voice:asset(item.voice,/\.mp3$/),winVoice:asset(item.winVoice,/\.mp3$/)}
  }
  async function load(){
    const path=document.querySelector('meta[name="island-catalog"]')?.content
    if(!path||!['https:','http:'].includes(location.protocol))return false
    try{
      const url=new URL(path,location.href)
      if(url.origin!==location.origin&&url.protocol!=='https:')return false
      const data=JSON.parse(await download(url,'catalog',128*1024))
      if(data?.schema!==1||!Array.isArray(data.games)||data.games.length>80)return false
      const seen=new Set()
      for(const item of data.games){
        // Reject both entries if a manifest accidentally repeats an ID.
        if(!isId(item?.id))continue
        if(seen.has(item.id)){entries.delete(item.id);continue}
        seen.add(item.id)
        try{
          const game=parse(item,url)
          if(game)entries.set(game.id,game)
        }catch{ /* Other valid cards remain available. */ }
      }
      for(const [id,game] of entries){
        window.islandGames[id]=api=>window.playIslandExtension(api,game,prefs,download)
      }
      return entries.size>0
    }catch{ return false } // A missing catalog never blocks the built-in games.
  }

  // The ordinary illustration stays underneath if a custom cover is missing.
  // Release each temporary object URL after its image has decoded.
  const covers=new Map()
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(list=>{
    for(const item of list)if(item.isIntersecting)showCover(item.target)
  }):null
  function showCover(el){
    observer?.unobserve(el)
    const game=entries.get(el.dataset.cover)
    if(!game?.cover)return
    if(!covers.has(game.id)){
      const job=download(game.cover,'cover',1024*1024)
      covers.set(game.id,job)
      job.finally(()=>covers.delete(game.id)).catch(()=>{})
    }
    covers.get(game.id).then(blob=>{
      if(!el.isConnected)return
      const img=new Image(),url=URL.createObjectURL(blob)
      img.alt=''
      img.onload=()=>{URL.revokeObjectURL(url);el.replaceChildren(img)}
      img.onerror=()=>URL.revokeObjectURL(url)
      img.src=url
    }).catch(()=>{})
  }
  function paint(root){
    for(const el of root.querySelectorAll('[data-cover]')){
      if(observer)observer.observe(el)
      else showCover(el)
    }
  }
  function clear(root){
    if(observer)for(const el of root.querySelectorAll('[data-cover]'))observer.unobserve(el)
  }
  return {load,entries,areas,ids,cards,passed,record,counts,paint,clear,storageKey,refresh,
    voice:url=>download(url,'voice',2*1024*1024)}
}
