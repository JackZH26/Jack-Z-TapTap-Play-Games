# 海上列车

[在 TapTap Play 游玩](https://play.taptap.com/g/rcemgg-sea-train) · [返回作品目录](../../README.md#cape-express)

**节奏与反应 · 道岔节奏**

列车沿海桥绕过环礁，预告铃会提示下一道岔口的方向。等车头驶入绿色轨段再滑动，熟悉路线后还得适应每圈变化的节奏。

<p>
<a href="https://play.taptap.com/g/rcemgg-sea-train"><img src="./cover.webp" alt="海上列车 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="海上列车 · 道岔节奏实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="海上列车 · 道岔节奏实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="海上列车 · 道岔节奏实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 车头进入绿色轨段时，按箭头左右滑动。
2. 滑早或滑反会脱轨，太晚会撞上障碍。
3. 每圈变换节奏，预告铃能看下一岔方向。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`route.mjs`](./route.mjs) 可以看到轨道分段与道岔方向。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
