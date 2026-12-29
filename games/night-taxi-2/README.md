# 我在夜里开滴滴 2

[在 TapTap Play 游玩](https://play.taptap.com/g/cdjswb-night-taxi-2) · [返回作品目录](../../README.md#night-taxi-2)

**故事与远行 · 公路怪谈**

后排已经空了，副驾却响了一声。穿过迎面车流，在路边系着白巾的椅子前慢下来换物，设法把第九位乘客送去吃席。

<p>
<a href="https://play.taptap.com/g/cdjswb-night-taxi-2"><img src="./cover.webp" alt="我在夜里开滴滴 2 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左滑借道超车，右滑并回避让。到站点手机靠边。
2. 上推加速，轻拉慢行。白巾椅前下拉到底按住换物。
3. 点镜子细看，暂停可切换轻缓模式，夜班簿可重跑。
4. 方向键驾驶，S 慢行，M 看镜，回车操作，空格暂停。

## 从哪里读代码

- [`ride.js`](./ride.js) 是程序入口。
- [`traffic.js`](./traffic.js) 可以看到夜路中迎面车辆的行为。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
