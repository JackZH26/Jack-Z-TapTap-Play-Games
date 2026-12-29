# 我在手机玩欧卡

[在 TapTap Play 游玩](https://play.taptap.com/g/3shca5-euro-truck-drive) · [返回作品目录](../../README.md#mobile-euro-truck)

**驾驶与穿行 · 卡车巡航**

开着卡车穿过南法雨幕。左滑借道，等整辆货车都落到身后再并回右道。一次干净的超越能给行车手账添一枚印章。

<p>
<a href="https://play.taptap.com/g/3shca5-euro-truck-drive"><img src="./cover.webp" alt="我在手机玩欧卡 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 看准空档左滑借道，超过整辆车后右滑并回。无碰撞才计入连续超车。
2. 上推加速，下拉刹车，松手恢复巡航。
3. 底栏换台、换天气。超车并回收集印章，暂停查看手账。
4. 电脑用方向键驾驶，R 换台，W 切换天气。

## 从哪里读代码

- [`drive.js`](./drive.js) 是程序入口。
- [`road.js`](./road.js) 可以看到公路和路边景物的渲染。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
