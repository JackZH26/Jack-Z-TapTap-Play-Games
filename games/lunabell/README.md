# 月港缓降

[在 TapTap Play 游玩](https://play.taptap.com/g/46679k-lunar-paws) · [返回作品目录](../../README.md#lunabell)

**节奏与反应 · 反推着陆**

按住反推给下落的猫舱减速，松手让它继续下降。月台一直在移动，既要把双脚送进台面，又要为最后一次点火留下燃料。

<p>
<a href="https://play.taptap.com/g/46679k-lunar-paws"><img src="./cover.webp" alt="月港缓降 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="月港缓降 · 反推着陆实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="月港缓降 · 反推着陆实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="月港缓降 · 反推着陆实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点一下出发，按住减速，松开加速下降。
2. 箭头变绿且双脚对准台面时落地。
3. 省燃料、落得轻、靠中心能多得分，连过八港。
4. 电脑按住空格或鼠标左键。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`flight.js`](./flight.js) 可以看到反推、燃料和着陆判定。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
