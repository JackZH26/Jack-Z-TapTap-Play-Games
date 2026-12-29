# 飞越陆家嘴

[在 TapTap Play 游玩](https://play.taptap.com/g/p4ef35-fly-over-lujiazui) · [返回作品目录](../../README.md#breakline)

**驾驶与穿行 · 绳索摆荡**

把绳索挂上上海的地标，借下坠提速，回升时松手抛飞。下一根绳挂在哪里，决定了能否拐过楼角、顺路收下星章。

<p>
<a href="https://play.taptap.com/g/p4ef35-fly-over-lujiazui"><img src="./cover.webp" alt="飞越陆家嘴 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 按住挂索，回升时松手抛飞，再按换索。
2. 左右拖动转向，俯冲可以快速下降。
3. 着陆结束计时，地图可选地标和每周飞行挑战。
4. 鼠标或空格挂索，AD 转向，S 俯冲，M 地图。

## 从哪里读代码

- [`src/game.js`](./src/game.js) 是程序入口。
- [`src/flight.js`](./src/flight.js) 可以看到挂索、摆荡与抛飞。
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

[`THREE-LICENSE.txt`](./THREE-LICENSE.txt)
