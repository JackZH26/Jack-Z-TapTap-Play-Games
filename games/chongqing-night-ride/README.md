# 重庆夜骑

[在 TapTap Play 游玩](https://play.taptap.com/g/gu7ngf-chongqing-night-ride) · [返回作品目录](../../README.md#chongqing-night-ride)

**驾驶与穿行 · 城市速降**

沿重庆的穿楼列车冲下石梯，穿过夜市再骑回天台。在双黄线旁起跳越过矮栏，遇到青色高墙就要提前给转向留出距离。

<p>
<a href="https://play.taptap.com/g/gu7ngf-chongqing-night-ride"><img src="./cover.webp" alt="重庆夜骑 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="重庆夜骑 · 城市速降实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="重庆夜骑 · 城市速降实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="重庆夜骑 · 城市速降实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点画面出发，左右拖动转向，下滑刹车。
2. 到双黄线附近上滑，腾空飞过矮栏。
3. 青色高墙必须绕行，每次碰撞罚时 1.5 秒。
4. 键盘 A、D 转向，S 刹车，空格起跳。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`course.js`](./course.js) 可以看到山城环线的赛道定义。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
