# 棱光接力

[在 TapTap Play 游玩](https://play.taptap.com/g/ga5yg7-prism-relay) · [返回作品目录](../../README.md#prismrelay)

**观察与推理 · 光路交换**

拨动相邻两束光之间的闸门，让光束交换路线，再穿过棱镜。把每束光送进形状相同的终端，试着少拨一次就点亮整排插槽。

<p>
<a href="https://play.taptap.com/g/ga5yg7-prism-relay"><img src="./cover.webp" alt="棱光接力 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="棱光接力 · 光路交换实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="棱光接力 · 光路交换实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="棱光接力 · 光路交换实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点击双箭头交换两束光，再点交叉恢复直通。
2. 让下方插槽全部亮起。最短解三星，接手或用提示得一星。
3. 方向键选闸，空格切换，R 重试。
4. 最短解得满分，多走一步扣 30 分，使用提示会扣分。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`logic.js`](./logic.js) 可以看到交换光束与判断连通。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
