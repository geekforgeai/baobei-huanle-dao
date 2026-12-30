// Offline preflight. Never run scripts from the game directory.
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.argv[2] ? resolve(process.argv[2]) :
  fileURLToPath(new URL('../宝贝欢乐岛-游戏资源库/public/', import.meta.url))
const utf8 = new TextDecoder('utf-8', { fatal: true })
const areas = ['forest', 'castle', 'park', 'studio', 'family', 'pinyin']
const short = (s, n) => typeof s === 'string' && s.trim() && s.length <= n &&
  !/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(s)
function check(ok, message) {
  if (!ok) throw Error(message)
}

// Check exact casing even on Windows. Only descend into real directories.
function load(parts, limit) {
  let path = root
  for (const [index, part] of parts.entries()) {
    check(readdirSync(path).includes(part), '缺少文件或大小写有误 ' + parts.join('/'))
    path = join(path, part)
    const stat = lstatSync(path)
    if (index < parts.length - 1) check(stat.isDirectory(), '需要普通目录 ' + path)
    else check(stat.isFile() && stat.size > 0 && stat.size <= limit * 1024,
      '需要非空普通文件且不超过 ' + limit + ' KiB ' + path)
  }
  return readFileSync(path)
}

function mp3(bytes) {
  // A leading ID3v2 tag alone isn't audio. Skip it and check the first Layer III frame header.
  let i = 0
  if (bytes.toString('ascii', 0, 3) === 'ID3') {
    if (bytes.length < 10 || bytes.subarray(6, 10).some(n => n > 127)) return false
    i = 10 + bytes.subarray(6, 10).reduce((n, digit) => n * 128 + digit, 0)
    if (bytes[3] === 4 && (bytes[5] & 16)) i += 10
  }
  return bytes.length > i + 4 && bytes[i] === 0xff && (bytes[i + 1] & 0xe6) === 0xe2 &&
    (bytes[i + 1] & 0x18) !== 0x08 && (bytes[i + 2] & 0xf0) !== 0xf0 && (bytes[i + 2] & 0x0c) !== 0x0c
}
const signatures = {
  png: b => b.length > 32 && b.toString('hex', 0, 8) === '89504e470d0a1a0a',
  webp: b => b.length > 16 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
  jpg: b => b.length > 4 && b.toString('hex', 0, 3) === 'ffd8ff',
  mp3
}
signatures.jpeg = signatures.jpg

// Keep these checks and limits in sync with extensions.js and extension-stage.js.
function validate(game) {
  const { id, version } = game
  check(areas.includes(game.area), 'area 分区无效')
  check(short(game.name, 12), 'name 应为 1–12 个字符的纯文本')
  check(short(game.rule, 96), 'rule 应为 1–96 个字符的纯文本')
  check(typeof version === 'string' && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(version), 'version 应类似 1.0.0')
  const html = utf8.decode(load([id, version, 'index.html'], 24 * 1024))
  check(/<script\b/i.test(html) && /\bislandGame\b/.test(html) && /\bstart\b/.test(html),
    'index.html 缺少内联脚本或 islandGame.start 入口')
  for (const key of ['cover', 'voice', 'winVoice']) {
    const name = game[key]
    if (name === undefined) continue
    const cover = key === 'cover'
    check(typeof name === 'string' && /^[a-zA-Z0-9_-]{1,64}\.[a-z0-9]{3,4}$/.test(name) &&
      (cover ? /\.(png|webp|jpg|jpeg)$/.test(name) : /\.mp3$/.test(name)), key + ' 文件名或扩展名有误')
    const bytes = load([id, version, name], cover ? 1024 : 2048)
    check(signatures[name.split('.')[1]](bytes), '文件头与格式不符 ' + name)
  }
  for (const key of ['level', 'progress', 'win']) {
    if (!new RegExp('\\b' + key + '\\b').test(html)) console.warn(id + ' 未找到 ' + key + '，请实玩确认')
  }
}

try {
  const { schema, games } = JSON.parse(utf8.decode(load(['catalog.json'], 128)))
  check(schema === 1 && Array.isArray(games) && games.length <= 80, '需要 schema 1 和最多 80 项的 games 数组')
  const seen = new Set()
  let enabled = 0
  for (const [index, game] of games.entries()) {
    const id = game?.id
    check(typeof id === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(id), '第 ' + (index + 1) + ' 项 ID 无效')
    check(!seen.has(id), '重复 ID ' + id)
    seen.add(id)
    if (game.enabled === false) continue
    check(game.enabled === undefined || game.enabled === true, id + ' 的 enabled 必须是布尔值')
    try { validate(game) } catch (error) { throw Error(id + ' ' + error.message) }
    enabled++
  }
  console.log('清单检查通过，共 ' + games.length + ' 项，已检查 ' + enabled + ' 款启用游戏的文件。')
} catch (error) {
  console.error('清单检查失败，' + error.message)
  process.exitCode = 1
}
