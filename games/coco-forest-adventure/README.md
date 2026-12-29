# 可可的森林冒险

[在 TapTap Play 游玩](https://play.taptap.com/p/pt7hpa-coco-s-forest-adventure) · [返回作品目录](../../README.md#coco-forest-adventure)

**故事与远行 · 营火生存**

带着背灯犬松子走进永夜森林。给营火添柴，趁着火光还在，用伞挡开捣乱鬼，去敲响四季钟，循着一封封来信寻找爸爸。

<p>
<a href="https://play.taptap.com/p/pt7hpa-coco-s-forest-adventure"><img src="./cover.webp" alt="可可的森林冒险 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="可可的森林冒险 · 营火生存实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="可可的森林冒险 · 营火生存实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="可可的森林冒险 · 营火生存实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点果树三次收木材，劈柴后给营火添柴。
2. 点目标靠近钟或灯，再按动作确认。
3. 黑潮时靠近火光，用伞赶走捣乱鬼。

## 从哪里读代码

- [`lantern/game/main.js`](./lantern/game/main.js) 是程序入口。
- [`lantern/game/sim.js`](./lantern/game/sim.js) 可以看到营火、体力与森林探索的状态变化。
- 构建配置见 [`build.mjs`](./build.mjs) 和 [`package.json`](./package.json)。

## 本地运行

使用 Node.js 24、npm 和 Python 3。在当前游戏目录执行以下命令。

```sh
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`lantern/game/ui/OFL.txt`](./lantern/game/ui/OFL.txt) · [`vendor/THREE-LICENSE`](./vendor/THREE-LICENSE) · [`vendor/woolgathering/LICENSE`](./vendor/woolgathering/LICENSE)
