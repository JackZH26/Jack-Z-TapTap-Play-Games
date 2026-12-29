# 雨巷弦灯

[在 TapTap Play 游玩](https://play.taptap.com/g/vk9sgm-rainlight) · [返回作品目录](../../README.md#wirechime)

**观察与推理 · 重力布线**

把轻重不同的小鸟挪到电线的空位上。脚下圆点越多，电线就被压得越低。调好相邻两段的高度，让所有灯同时落进星环。

<p>
<a href="https://play.taptap.com/g/vk9sgm-rainlight"><img src="./cover.webp" alt="雨巷弦灯 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="雨巷弦灯 · 重力布线实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="雨巷弦灯 · 重力布线实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="雨巷弦灯 · 重力布线实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 拖鸟到空位，或先点鸟再点空位。脚下圆点越多，压得越深。
2. 箭头指示灯要升还是降，全部变成对勾即过关。
3. 方向键选位置，空格确认，R 重试，H 提示。
4. 最短步数每步100分，额外一步扣30，提示扣50。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`wire.js`](./wire.js) 可以看到鸟的重量如何影响弦灯高度。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
