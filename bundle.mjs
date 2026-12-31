// Development build preserves PNGs. Compact release embeds WebP at the same pixel sizes.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const args=process.argv.slice(2)
const help=`Build a standalone offline game in this directory.
Usage: node bundle.mjs [--compact] [--pages]
  node bundle.mjs            Keep original PNG files (Node.js only)
  node bundle.mjs --compact  Encode full-size WebP for iPad (requires ffmpeg with libwebp)
  node bundle.mjs --pages    Build the compact file and update docs/index.html for GitHub Pages`
if(args.includes('--help')){console.log(help);process.exit(0)}
if(args.some(a=>!['--compact','--pages'].includes(a))){console.error(help);process.exit(2)}
const pages=args.includes('--pages')
const compact=pages||args.includes('--compact')
const here=name=>new URL('./'+name,import.meta.url)
const text=name=>readFileSync(here(name),'utf8')
function embedded(name,attr){
  const source=readFileSync(here(name))
  let bytes=source,ext='png'
  if(compact){
    const out=spawnSync('ffmpeg',['-loglevel','error','-i','pipe:0','-frames:v','1',
      '-pix_fmt','bgra','-c:v','libwebp','-quality','94','-compression_level','6','-f','webp','pipe:1'],
      {input:source,windowsHide:true,maxBuffer:16*1024*1024})
    if(out.status!==0||out.stdout?.toString('ascii',8,12)!=='WEBP'){
      console.error('Cannot pack '+name+'. Check ffmpeg and libwebp, or run node bundle.mjs to keep PNG files.',out.error?.message||out.stderr?.toString().trim())
      process.exit(1)
    }
    if(out.stdout.length<source.length){bytes=out.stdout;ext='webp'}
  }
  return attr+'="data:image/'+ext+';base64,'+bytes.toString('base64')+'"'
}
const source=text('index.html').replace(/\r\n/g,'\n')
const catalogTags=source.match(/^ *<meta name="island-catalog" content="[^"]+">$/gm)
if(catalogTags?.length!==1)throw Error('Expected a single game catalog')
const [catalogTag]=catalogTags
const address=catalogTag.match(/content="([^"]+)"/)[1]
const hostedHere=address==='docs/games/catalog.json'
if(!hostedHere){
  // An external game library is a fixed, reviewed build setting.
  const endpoint=new URL(address)
  if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||
      !endpoint.pathname.endsWith('/catalog.json')||endpoint.href!==address)throw Error('Invalid game catalog URL')
}
const shared=source
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+text(name)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+text(name)+'\n</script>')
  .replace(/(src|href)="([^"/]+\.png)"/g,(_,attr,name)=>embedded(name,attr))
// Only the published build can fetch games. Local HTML also stays offline
// when an iPad viewer serves it through a loopback web server.
const page=shared.replace(catalogTag+'\n','')
if(page.includes('<meta name="island-catalog"'))throw Error('Offline build must have no catalog')
writeFileSync(here('宝贝欢乐岛.html'),page)
console.log('宝贝欢乐岛.html',Buffer.byteLength(page),'bytes')
if(pages){
  mkdirSync(here('docs/'),{recursive:true})
  writeFileSync(here('docs/.nojekyll'),'')
  if(hostedHere){
    const catalog=JSON.parse(text(address))
    if(catalog.schema!==1||!Array.isArray(catalog.games))throw Error('Invalid catalog')
  }
  const book=spawnSync(process.execPath,['pinyin-book/bundle.mjs','--pages'],{cwd:here('./'),stdio:'inherit',windowsHide:true})
  if(book.status!==0)throw Error('Cannot publish the pinyin book')
  const hosted=shared.replace('<title>宝贝欢乐岛 6.5 · 亲子游戏大厅</title>','<title>宝贝欢乐岛 6.6.4.4 · 魔法拼音书试玩</title>')
  const web=hostedHere?hosted.replace(catalogTag,catalogTag.replace('docs/games/','games/')):hosted
  writeFileSync(here('docs/index.html'),web)
  console.log('GitHub Pages: docs/index.html')
}
