// The single-file download stays independent. Web copies include a way back to the island.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const here=p=>new URL(p,import.meta.url)
const text=p=>readFileSync(here(p),'utf8').replace(/\r\n/g,'\n')
const sprites=new Map()
function encode(file){
  if(sprites.has(file))return sprites.get(file)
  const input=readFileSync(here(file))
  const out=spawnSync('ffmpeg',['-loglevel','error','-i','pipe:0','-frames:v','1','-pix_fmt','bgra','-c:v','libwebp','-quality','96','-compression_level','6','-f','webp','pipe:1'],{input,windowsHide:true,maxBuffer:12*1024*1024})
  const compact=out.status===0&&out.stdout?.toString('ascii',8,12)==='WEBP'&&out.stdout.length<input.length
  const src='data:image/'+(compact?'webp':'png')+';base64,'+(compact?out.stdout:input).toString('base64')
  sprites.set(file,src)
  return src
}
const html=text('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,n)=>'<style>\n'+text(n).replace(/url\(["']([^"']+\.png)["']\)/g,(_,f)=>'url("'+encode(f)+'")')+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>'<script>\n'+text(n)+'\n</script>')
if(sprites.size!==8||/https?:\/\/|<script src=|file:\/\/|sediment:|X-Amz-Signature/i.test(html))throw Error('Unexpected asset')
mkdirSync(here('../传到iPad/'),{recursive:true})
writeFileSync(here('../传到iPad/魔法拼音书-6.6.4.4-三十八音试玩版.html'),html)
console.log('Offline,',sprites.size,'images,',Buffer.byteLength(html),'bytes')
if(process.argv.includes('--pages')){
  const web=html.replace('<head>','<head>\n<meta name="island-home" content="../">')
  mkdirSync(here('../docs/pinyin-book/'),{recursive:true})
  writeFileSync(here('../docs/pinyin-book/index.html'),web)
  console.log('GitHub Pages: docs/pinyin-book/index.html')
}
