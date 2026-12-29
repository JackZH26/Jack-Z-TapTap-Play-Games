# 小奶猫下高架

[在 TapTap Play 游玩](https://play.taptap.com/p/xbmjdj-kitten-on-the-overpass) · [返回作品目录](../../README.md#kitten-on-the-overpass)

**驾驶与穿行 · 车流穿行**

小奶猫困在雨夜的高架上。轻滑一步先挪到虚线处，看橙色转向灯，等长车的车尾完全通过再迈出第二步。

<p>
<a href="https://play.taptap.com/p/xbmjdj-kitten-on-the-overpass"><img src="./cover.webp" alt="小奶猫下高架 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="小奶猫下高架 · 车流穿行实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="小奶猫下高架 · 车流穿行实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="小奶猫下高架 · 车流穿行实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左右滑动，或用方向键和 A、D 横移。
2. 轻滑一步到虚线，再滑一步换车道。
3. 看橙色转向灯，等长车车尾通过再横移。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/route.js`](./src/route.js) 可以看到高架道路和车流状态。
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

[`assets/credits.json`](./assets/credits.json) · [`assets/fflate-LICENSE.txt`](./assets/fflate-LICENSE.txt) · [`assets/OFL.txt`](./assets/OFL.txt) · [`assets/three-LICENSE.txt`](./assets/three-LICENSE.txt) · [`credits.txt`](./credits.txt) · [`LICENSES.md`](./LICENSES.md)
