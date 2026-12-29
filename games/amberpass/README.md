# 琥珀关

[在 TapTap Play 游玩](https://play.taptap.com/g/vwxr5x-amber-gate) · [返回作品目录](../../README.md#amberpass)

**观察与推理 · 观察辨错**

为宝石甲虫验票。对照票根核对触角、胸针和左右翼斑点，向右放行、向左退回。越接近下班，留给每张票的时间越短。

<p>
<a href="https://play.taptap.com/g/vwxr5x-amber-gate"><img src="./cover.webp" alt="琥珀关 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="琥珀关 · 观察辨错实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="琥珀关 · 观察辨错实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="琥珀关 · 观察辨错实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 从上到下核对触角、胸针和每侧翅膀的斑点数。
2. 全对向右划放行，有一处不同就左划退回，也可点印钮或按左右键。
3. 验完十八张票，错三次下班。连对和快判有加分，后六张限时更短。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`shift.js`](./shift.js) 可以看到验票规则与轮次。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
