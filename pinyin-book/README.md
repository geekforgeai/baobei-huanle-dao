# 魔法拼音书 6.6.3

[在线试玩](https://play.zjxlink.cn/pinyin-book/) · [返回大厅](https://play.zjxlink.cn/)

四个独立试玩单元共 12 颗星。书的左页是声母 b、sh，右页是韵母 ɑ、ɑi。选一张卡片进入读页，底部三个按钮切换当前单元的练习。左上角可返回目录，点星星可以复习。建议 iPad 横屏。

| 单元 | 跟读 | 例字 | 描红顺序 |
| --- | --- | --- | --- |
| ɑ | 张大嘴巴 | mā 妈 | 左半圆、竖右弯 |
| b | 听广播 | bā 八 | 竖、右半圆 |
| sh | 小狮子 | shū 书 | s、h 的竖和弯竖 |
| ɑi | 挨在一起 | pāi 拍 | ɑ 的两笔、i 的竖和点 |

- **读一读**　点大字母听发音，点“听一听”和“听拼读”依次完成两边。彩色拼读块和例字也能点读。设置里可打开慢速跟读。没有麦克风采集或跟读评分。
- **写一写**　先看示范，从绿点顺着箭头描红。抬手后可以从进度点继续。也能选“自己写”，有足够的笔迹才可点“完成”。自由书写供家长和孩子一起对照，不会判断字形正误。
- **玩一玩**　每轮按发音找气球，共三轮。答错可重试，连续两次答错会出现字母提示。静音或设备无法播放时允许看图练习。

## 在本地运行

直接打开本目录的 `index.html`。在宝贝欢乐岛项目根目录执行以下命令，可生成及测试独立 HTML。

```powershell
node pinyin-book/bundle.mjs
node pinyin-book/check.mjs
node pinyin-book/audio-check.mjs
```

输出在 `传到iPad/魔法拼音书-6.6.3-四音试玩版.html`。有 FFmpeg 时打包器会尝试压缩插图，否则嵌入原 PNG。读音已内嵌，使用时无需联网。

测试使用 `playwright-core` 和本机 Chrome。运行 `check.mjs` 前可将环境变量 `CHANNEL` 设为 `webkit` 复查布局、指针交互、旋转和存档，需要有对应的 Playwright WebKit。连续触摸注入和实际音频解码测试使用 Chrome。

大厅仓库根目录执行 `node bundle.mjs --pages` 会更新 `docs/index.html` 和 `docs/pinyin-book/index.html`，再执行 `node build-makers.mjs` 和 `node pinyin-book/online-check.mjs` 可验证腾讯云与 GitHub Pages 的两套相对路径。在线版目录的左上角返回大厅，“怎么玩”在设置里。下载版的左上角仍直接打开玩法说明。

进度和设置使用独立的本地存储键 `happy-island.pinyin-book.v1`。保存情况取决于打开文件的应用和路径。不会修改原游戏大厅的记录。
