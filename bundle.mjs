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
function embedded(name){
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
  return 'src="data:image/'+ext+';base64,'+bytes.toString('base64')+'"'
}
const page=text('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+text(name)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+text(name)+'\n</script>')
  .replace(/src="([^"/]+\.png)"/g,(_,name)=>embedded(name))
writeFileSync(here('宝贝欢乐岛.html'),page)
console.log('宝贝欢乐岛.html',Buffer.byteLength(page),'bytes')
if(pages){
  mkdirSync(here('docs/'),{recursive:true})
  writeFileSync(here('docs/.nojekyll'),'')
  writeFileSync(here('docs/index.html'),page)
  console.log('GitHub Pages: docs/index.html')
}
