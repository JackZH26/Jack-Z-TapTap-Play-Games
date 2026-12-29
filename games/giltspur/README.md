# 金脉小火车

[在 TapTap Play 游玩](https://play.taptap.com/g/3kpsrv-gold-vein-train) · [返回作品目录](../../README.md#giltspur)

**观察与推理 · 一笔铺轨**

逐格连接矿柱，让火车采完金矿再驶进旗门。每格只能经过一次，走进死路就倒回前一个岔口，想想哪一块得留到最后。

<p>
<a href="https://play.taptap.com/g/3kpsrv-gold-vein-train"><img src="./cover.webp" alt="金脉小火车 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="金脉小火车 · 一笔铺轨实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="金脉小火车 · 一笔铺轨实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="金脉小火车 · 一笔铺轨实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点相邻矿柱、连续拖动或按方向键，逐格铺轨。
2. 每格只走一次，采完金矿再进旗门。断路可撤销。
3. 亲手铺满且不用提示和撤销得三星。
4. 每步计 100 分，撤销扣 12 分，提示扣 50 分。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`line.js`](./line.js) 可以看到铺轨路径与通关规则。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
