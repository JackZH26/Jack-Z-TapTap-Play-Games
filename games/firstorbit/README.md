# 321！点火！

[在 TapTap Play 游玩](https://play.taptap.com/g/a7v6km-321-liftoff) · [返回作品目录](../../README.md#firstorbit)

**装配与模拟 · 火箭装配**

从零件架上挑选部件，旋转对齐并锁紧五处接口。点火后亲手把握级间分离的窗口，失败时保留装配，只换一个零件再试。

<p>
<a href="https://play.taptap.com/g/a7v6km-321-liftoff"><img src="./cover.webp" alt="321！点火！ 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="321！点火！ · 火箭装配实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="321！点火！ · 火箭装配实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="321！点火！ · 火箭装配实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 挑选部件，拖动旋转，对准接口后安装并锁紧。
2. 五处锁紧后点火，等分离窗口亮起再按分离。
3. 数字键选部件，方向键换型，回车安装，空格点火或分离。
4. 失败后保留装配，换一件再试，通关后挑战更低成本。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`ascent.js`](./ascent.js) 可以看到火箭升空的各个阶段。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
