// Use the exact offline-ready build already checked for GitHub Pages.
// Only the Makers copy should load games from the second project.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const file = path => new URL(path, import.meta.url)
const catalog = 'https://games.zjxlink.cn/catalog.json'
const html = readFileSync(file('docs/index.html'), 'utf8')
const marker = '<meta name="island-catalog" content="games/catalog.json">'
if (html.indexOf(marker) < 0 || html.indexOf(marker) !== html.lastIndexOf(marker)) {
  throw new Error('Expected one relative catalog in the published lobby')
}

mkdirSync(file('dist/pinyin-book/'), { recursive: true })
// Keep GitHub Pages and iPad copies self-contained. On Makers, serve
// the same pictures separately without changing the audio or game scripts.
function saveArt(prefix, ext, data) {
  const bytes = Buffer.from(data, 'base64')
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
  const name = prefix + '-' + hash + '.' + ext
  writeFileSync(file('dist/' + name), bytes)
  return '/' + name
}

const source = readFileSync(file('docs/pinyin-book/index.html'), 'utf8')
const images = new Set()
const book = source.replace(/url\("data:image\/(webp|png);base64,([A-Za-z0-9+/=]+)"\)/g, (_, ext, data) => {
  const path = saveArt('pinyin-book/art', ext, data)
  images.add(path)
  return 'url("' + path + '")'
})
if (images.size !== 8) throw new Error('Expected all eight book illustrations')

// Only move the game background. Canvas textures remain embedded.
const gameArt = /(<img id="meadow" src=")data:image\/(webp|png);base64,([A-Za-z0-9+/=]+)"/g
const home = html.replace(marker, marker.replace('games/catalog.json', catalog))
if (home.match(gameArt)?.length !== 1) throw new Error('Expected one game background')
const lobby = home.replace(gameArt, (_, tag, ext, data) => tag + saveArt('meadow', ext, data) + '"')
writeFileSync(file('dist/pinyin-book/index.html'), book)
writeFileSync(file('dist/index.html'), lobby)
