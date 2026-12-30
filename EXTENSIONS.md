# 给宝贝欢乐岛添加新游戏

大厅版本 6.2，接口版本 1。内置 18 款游戏沿用原来的数字编号 0–17。扩展游戏用独立的英文 ID，升级、改名和下架都保留这个 ID。请勿把旧 ID 分配给别的游戏。

## 发布顺序

1. 给游戏选一个从未用过的 ID，准备一个自包含的 `index.html`。将图片、脚本和样式内嵌在这个文件里。只有卡片封面、讲解和通关配音可以单独放在同级目录。
2. 先上传游戏包，确认该版本的文件可取，再更新 `catalog.json`。同一次静态站点发布也可以包含这两部分。大厅每次打开都会重新读取清单，正在玩的游戏不会被替换。
3. 在游戏卡片里检查三个难度、静音、重玩、返回、通关和星星存档。新游戏能用后再通知家长刷新。
4. 如果要恢复旧版，把清单的 `version` 指回旧目录。临时下架可以设 `enabled` 为 `false`。请保留旧版文件，避免已经打开大厅的人在点开游戏时遇到缺失文件。

当前 GitHub Pages 的清单在 [docs/games/catalog.json](docs/games/catalog.json)。把以下示例中的游戏包放入 `docs/games/count-apples/1.0.0/` 即可按上述流程发布。清单和游戏文件更新时无需重建大厅，推送到主分支仍会触发 Pages 发布。当前线上清单是空的，示例仅用于说明。

腾讯云 Makers 的[大厅](https://play.zjxlink.cn/)从本仓库的 `main` 构建。运行 `node build-makers.mjs` 后仅发布 `dist`，不会改动 GitHub Pages 或离线版。腾讯云的扩展游戏请单独推送到[游戏资源库](https://github.com/geekforgeai/baobei-huanle-dao-games)的 `main` 分支。清单位于 `public/catalog.json`，游戏入口为 `public/<游戏 ID>/<版本>/index.html`。资源库发布后重新打开大厅即可。请勿在文件中存放密钥、个人资料或临时下载链接。

## 清单示例

```json
{
  "schema": 1,
  "games": [
    {
      "id": "count-apples",
      "name": "数苹果",
      "area": "castle",
      "version": "1.0.0",
      "rule": "看一看树上有几个苹果，再点对应的数字。",
      "enabled": true,
      "cover": "apple.webp",
      "voice": "intro.mp3",
      "winVoice": "win.mp3"
    }
  ]
}
```

- 清单使用 UTF-8 和 `application/json`，最多 128 KiB、80 条记录。清单不可用时仅展示内置游戏。重复 ID 对应的所有条目都会被跳过。
- ID 最多 48 个字符，以小写英文字母开头，其余可用小写英文字母、数字、短横线。版本由三组 1–5 位数字组成。目录由 ID 和版本确定，游戏入口固定为该目录里的 `index.html`，以 `text/html` 提供，最大 24 MiB。
- 名称最多 12 个字符，玩法最多 96 个字符。建议用 4–6 个字的短标题和一句玩法。不要放标签、换行或控制符。
- 分区代码为 `forest` 森林乐园、`castle` 智慧城堡、`park` 欢乐游乐场、`studio` 创意小屋、`family` 亲子广场、`pinyin` 拼音乐园。拼音扩展统一放在「更多拼音游戏」。
- `enabled` 默认开启。后三个素材字段可以省略。文件名仅允许英文字母、数字、下划线或短横线加一个小写扩展名。方形封面支持 PNG、WebP、JPEG，最大 1 MiB，缺少时显示礼物盒。MP3 配音每段最大 2 MiB，类型为 `audio/mpeg`。没有讲解时隐藏重听按钮，没有通关配音时使用大厅鼓励语音。

## 游戏接口

大厅在嵌入游戏前提供 `window.islandGame.start`。把以下连接代码放进游戏页面的内联脚本中。示例里的 `startRound` 和 `showHint` 由游戏自己实现。

```js
window.islandGame.start(api => {
  const target = [3, 5, 7][api.level]
  let hits = 0
  api.say('数一数树上的苹果。')
  api.progress(0, target)
  api.hint(() => showHint())
  startRound(() => {
    if (hits >= target) return
    api.pop()
    api.progress(++hits, target)
    if (hits === target) api.win('苹果都数对啦！')
  })
})
```

| 接口 | 用途 |
| --- | --- |
| `api.level` | 0 简单，1 普通，2 挑战 |
| `api.say(text)` | 改变下方提示文字，最多 96 个字符 |
| `api.progress(done, total)` | 进度为整数，0 ≤ done ≤ total ≤ 9999，total 最小为 1。计满时记通关星 |
| `api.win(text)` | 进入通关画面并补记星星，同一难度不重复计星 |
| `api.hint(fn)` | 启用提示按钮并绑定回调 |
| `api.pop()` | 让大厅按音量开关播放点按音效 |
| `api.motion()`、`api.sound()`、`api.voice()` | 读取动画、声音、讲解开关。游戏自己的动效和声音要遵守这些开关 |
| `api.onSound(fn)`、`api.onPause(fn)` | 立即告知当前声音、后台暂停状态，状态改变时再通知。请同步暂停计时和音频 |

每局在独立的沙箱内通过专属消息通道运行。退出或重玩后会清理游戏画面和通道。大厅负责星星、难度、设置、返回和重玩。不要依赖父页面、外部链接或浏览器存储。只发布经自己核查的代码，沙箱无法保证有问题的程序不会占用大量内存或卡住浏览器。

## 本地验收

先运行 `node bundle.mjs --pages`，再运行 `node extension-check.mjs` 和 `node backup-check.mjs`。测试会在临时浏览器环境运行，测试游戏由本地服务临时提供。不要将个人存档、测试目录或配音工具的链接提交到仓库。

独立离线文件不读取清单。它保留已导入的扩展游戏星星，但星星册只统计当前可玩的游戏。需要把新游戏也带到离线版时，需另做打包适配。
