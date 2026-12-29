# 不冲干净不舒服

[在 TapTap Play 游玩](https://play.taptap.com/p/mjty44-rinse-it-clean) · [返回作品目录](../../README.md#rinse-it-clean)

**装配与模拟 · 清洗模拟**

给沾满泥的车喷上泡沫，再换水枪冲出藏在泥下的涂装。绕到车身另一侧、压低水枪，把轮拱和底边的残泥也洗掉。

<p>
<a href="https://play.taptap.com/p/mjty44-rinse-it-clean"><img src="./cover.webp" alt="不冲干净不舒服 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点泡沫或水枪换枪。按住摇杆喷射，推动瞄准。
2. 松手停喷。拖空地绕车，点进度找残泥。
3. 方向键瞄准，空格喷射，F 换枪，Q E 绕车，W S 调高度。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/spray.js`](./src/spray.js) 可以看到水枪、泡沫与冲洗效果。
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

[`CREDITS.md`](./CREDITS.md) · [`public/notices.json`](./public/notices.json)
