# 空车

[在 TapTap Play 游玩](https://play.taptap.com/g/2w4pag-empty-cab) · [返回作品目录](../../README.md#empty-cab)

**故事与远行 · 悬疑驾驶**

女儿说陆峥来接她了，后视镜里却坐着陆峥。雨夜出车，留意乘客、在岔路选道，最后决定签下哪份证词。想改口，可以从小票回到当时的路口。

<p>
<a href="https://play.taptap.com/g/2w4pag-empty-cab"><img src="./cover.webp" alt="空车 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="空车 · 悬疑驾驶实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="空车 · 悬疑驾驶实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="空车 · 悬疑驾驶实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 打表，点后视镜看乘客。按住油门或刹车，左右转向。
2. 岔路选道，桥头决定靠边接电话还是开公频。
3. 选择要签的证词，从小票回到此前的决定。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`game.js`](./game.js#L5854) 可以看到从小票回到先前决定的逻辑。
- [`driveTick`](./game.js#L7744) 负责推进驾驶过程。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
