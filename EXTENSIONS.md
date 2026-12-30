# 给宝贝欢乐岛添加新游戏

大厅版本 6.5，接口版本 1。内置 18 款游戏沿用原来的数字编号 0–17。扩展游戏用独立的英文 ID，升级、改名和下架都保留这个 ID。大厅按 ID 记录收藏、最近玩过和星星，已有游戏更新版本不会再次作为新游戏出现。请勿把旧 ID 分配给别的游戏。

## 发布顺序

1. 给游戏选一个从未用过的 ID，准备一个自包含的 `index.html`。将图片、脚本和样式内嵌在这个文件里。只有卡片封面、讲解和通关配音可以单独放在同级目录。
2. 把条目加到本地 `catalog.json`，在大厅仓库运行下方检查命令。通过后，在游戏资源库一起发布清单和游戏包。如果分开发布，请先上传游戏包，确认该版本的文件可取，再更新清单。大厅每次打开都会重新读取清单，正在玩的游戏不会被替换。
3. 在游戏卡片里检查三个难度、静音、重玩、返回、通关和星星存档。新游戏能用后再通知家长刷新。
4. 如果要恢复旧版，把清单的 `version` 指回旧目录。临时下架可以设 `enabled` 为 `false`。请保留旧版文件，避免已经打开大厅的人在点开游戏时遇到缺失文件。

GitHub Pages 有自己的[清单](docs/games/catalog.json)，默认留空。若要同步「数苹果」，请将游戏包放入 `docs/games/count-apples/1.0.0/` 并更新该清单。清单和游戏文件更新时无需重建大厅，推送到主分支仍会触发 Pages 发布。

腾讯云 Makers 的[大厅](https://play.zjxlink.cn/)从本仓库的 `main` 构建。运行 `node build-makers.mjs` 后仅发布 `dist`，不会改动 GitHub Pages 或离线版。腾讯云的扩展游戏请单独推送到[游戏资源库](https://github.com/geekforgeai/baobei-huanle-dao-games)的 `main` 分支。清单位于 `public/catalog.json`，游戏入口为 `public/<游戏 ID>/<版本>/index.html`。资源库发布后重新打开大厅即可。请勿在文件中存放密钥、个人资料或临时下载链接。

## 清单示例

这是资源库里「数苹果」的条目。添加新游戏时复制数组里的对象，改用自己的 ID、目录、素材和玩法，保留原有条目。

```json
{
  "schema": 1,
  "games": [
    {
      "id": "count-apples",
      "name": "数苹果",
      "area": "castle",
      "version": "1.0.0",
      "rule": "树上有几个苹果？点一下苹果，给它标上数字。数完后，选出下面的答案吧！",
      "enabled": true,
      "cover": "apple.png",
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

大厅在嵌入游戏前提供 `window.islandGame.start`。下面是一份可在大厅内试玩的最小 `index.html`，用来检查三档难度、提示、进度和通关。新建游戏时替换按钮和玩法，保留接口调用。单独打开文件时没有大厅接口。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<style>body{display:grid;place-items:center}button{font-size:2rem;padding:1rem}</style>
<button id="apple">🍎 摘苹果</button>
<script>
window.islandGame.start(api => {
  const button = document.getElementById('apple')
  const target = [3, 5, 7][api.level]
  let hits = 0
  api.say('摘下 ' + target + ' 个苹果吧！')
  api.progress(0, target)
  api.hint(() => api.say('再点 ' + (target - hits) + ' 下苹果。'))
  button.onclick = () => {
    if (hits >= target) return
    api.pop()
    api.progress(++hits, target)
    if (hits === target) api.win('苹果摘够啦！')
  }
})
</script>
</html>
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

在大厅仓库运行 `node validate-games.mjs`，默认读取相邻的 `宝贝欢乐岛-游戏资源库/public`。若仓库目录名不同，运行 `node validate-games.mjs ../baobei-huanle-dao-games/public`。检查 Pages 时运行 `node validate-games.mjs docs/games`。

命令只需 Node.js。它检查清单、重复 ID、启用游戏的路径和文件大小、入口标记，以及已声明封面和配音的文件头。临时下架的游戏仍占用 ID。错误会返回非零退出码。脚本不执行游戏，接口关键字提示和文件头检查无法证明游戏或素材能正常运行。请在大厅继续验收。

1. 用新的浏览器配置打开大厅，从礼盒找到游戏。打开详情后确认礼盒数量减少，检查封面、讲解、静音、收藏和所属分区。
2. 分别启动简单、普通、挑战。以「数苹果」为例，初始进度依次为 0/3、0/5、0/7。答错不推进，答对只前进一步，重玩复位。检查提示、返回和最近玩过。
3. 通关时听通关配音，确认每个难度只增加一颗通关星。重玩同一难度不重复加星。刷新后检查星星、收藏和最近玩过都还在。

修改大厅接口时，先运行 `node bundle.mjs --pages`，再运行 `node extension-check.mjs` 和 `node backup-check.mjs`。这些浏览器测试使用临时示例游戏。不要将个人存档、测试目录或配音工具的链接提交到仓库。

独立离线文件不读取清单。它保留已导入的扩展游戏星星，但星星册只统计当前可玩的游戏。需要把新游戏也带到离线版时，需另做打包适配。
