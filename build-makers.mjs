// Use the exact offline-ready build already checked for GitHub Pages.
// Only the Makers copy should load games from the second project.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const file = path => new URL(path, import.meta.url)
const catalog = 'https://games.zjxlink.cn/catalog.json'
const html = readFileSync(file('docs/index.html'), 'utf8')
const marker = '<meta name="island-catalog" content="games/catalog.json">'
if (html.indexOf(marker) < 0 || html.indexOf(marker) !== html.lastIndexOf(marker)) {
  throw new Error('Expected one relative catalog in the published lobby')
}

mkdirSync(file('dist/pinyin-book/'), { recursive: true })
copyFileSync(file('docs/pinyin-book/index.html'), file('dist/pinyin-book/index.html'))
writeFileSync(file('dist/index.html'), html.replace(marker, marker.replace('games/catalog.json', catalog)))
