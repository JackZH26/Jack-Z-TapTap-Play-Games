# 一刀成器

[在 TapTap Play 游玩](https://play.taptap.com/g/uyw9ey-gilded-clay) · [返回作品目录](../../README.md#kilncurve)

**装配与模拟 · 陶艺修坯**

把刀贴上旋转的陶坯，沿着青线慢慢削出器形。贴合时刀痕变金，见红就抬刀。修满一圈，等它上釉烧成金彩瓷。

<p>
<a href="https://play.taptap.com/g/uyw9ey-gilded-clay"><img src="./cover.webp" alt="一刀成器 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="一刀成器 · 陶艺修坯实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="一刀成器 · 陶艺修坯实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="一刀成器 · 陶艺修坯实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 按住陶坯沿任一侧青线慢削，贴合变金，见红立即松手。
2. 修满进度自动上釉，点击接着做下一件，共八件。
3. 无损可集印，底部起刀、一次不松、12 秒内各加一印。
4. 键盘用 WASD 移刀，按住空格切削，回车继续。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`clay.js`](./clay.js) 可以看到陶器轮廓与成器评价。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
