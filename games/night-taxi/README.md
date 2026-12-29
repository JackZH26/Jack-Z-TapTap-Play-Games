# 我在夜里开滴滴

[在 TapTap Play 游玩](https://play.taptap.com/g/ezay94-night-taxi) · [返回作品目录](../../README.md#night-taxi)

**故事与远行 · 夜班悬疑**

沿着一条山路接下十笔夜班订单。对照小票听清乘客的要求，不时看一眼后视镜，在该停车的地方把车停稳。

<p>
<a href="https://play.taptap.com/g/ezay94-night-taxi"><img src="./cover.webp" alt="我在夜里开滴滴 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 上推加速，下拉刹车，到站下拉一次靠边。
2. 点镜子观察，留意乘客要求，点手机操作。
3. 暂停可降低惊吓，夜班簿可回看及重跑。
4. 方向键驾驶，M 看镜子，回车操作，空格暂停。

## 从哪里读代码

- [`ride.js`](./ride.js) 是程序入口。
- [`orders.js`](./orders.js) 可以看到订单、乘客和故事分支。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
