# 云轨快递

[在 TapTap Play 游玩](https://play.taptap.com/g/cyv7k2-cloudpost) · [返回作品目录](../../README.md#cloudpost)

**驾驶与穿行 · 滑翔竞速**

驾驶邮包沿着云轨滑行。越过轨道厚边就能展开纸翼，在空中修正方向，顺着下层滑道落地，抄近路赶到邮局。

<p>
<a href="https://play.taptap.com/g/cyv7k2-cloudpost"><img src="./cover.webp" alt="云轨快递 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="云轨快递 · 滑翔竞速实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="云轨快递 · 滑翔竞速实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="云轨快递 · 滑翔竞速实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左右拖动横移，电脑用 A、D 控制方向。
2. 越过轨道厚边展开纸翼，空中仍可调整。
3. 顺向落回下层滑面，抢先抵达邮局。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`physics.js`](./physics.js) 可以看到云轨滑行与离轨滑翔。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
