# Peter的平行宇宙

[在 TapTap Play 游玩](https://play.taptap.com/p/xyrs49-peter-s-parallel-worlds) · [返回作品目录](../../README.md#peters-parallel-worlds)

**故事与远行 · 互动叙事**

将一张停住时间的车票拖进日蚀，穿过百年车站，跟着鱼群潜入海里。一路拨动星仪，在双环重合的那一瞬松手回家。

<p>
<a href="https://play.taptap.com/p/xyrs49-peter-s-parallel-worlds"><img src="./cover.webp" alt="Peter的平行宇宙 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 按住车票，拖入日蚀。
2. 上划穿越百年，触碰水面俯冲。
3. 深潜按住双环，追鱼拨星，合环时松手回家。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/journey.js`](./src/journey.js) 可以看到旅程各段的节奏与场景过渡。
- 构建配置见 [`vite.config.js`](./vite.config.js) 和 [`package.json`](./package.json)。

## 本地运行

使用 Node.js 24、npm 和 Python 3。在当前游戏目录执行以下命令。

```sh
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`CREDITS.txt`](./CREDITS.txt) · [`public/CODEVEMBER-LICENSE`](./public/CODEVEMBER-LICENSE) · [`public/MESHOPT-LICENSE`](./public/MESHOPT-LICENSE) · [`public/THREE-LICENSE`](./public/THREE-LICENSE) · [`public/TOKYO-CREDITS.md`](./public/TOKYO-CREDITS.md) · [`public/TOKYO-LICENSE`](./public/TOKYO-LICENSE) · [`public/VRM-LICENSE`](./public/VRM-LICENSE)
