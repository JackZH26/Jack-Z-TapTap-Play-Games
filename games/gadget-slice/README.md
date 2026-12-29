# 毁灭吧！电子君！

[在 TapTap Play 游玩](https://play.taptap.com/g/2tyjh4-gadget-slice) · [返回作品目录](../../README.md#gadget-slice)

**装配与模拟 · 连斩拆解**

划开空中飞起的电器，找到发亮的铜桥，换个方向再补一刀。尽量一划切开多台，同时给混进来的黑色炸弹留出空隙。

<p>
<a href="https://play.taptap.com/g/2tyjh4-gadget-slice"><img src="./cover.webp" alt="毁灭吧！电子君！ 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 划过飞起的电器，一划多台有加分。
2. 切过亮点后换向补刀，躲开黑色炸弹。
3. 三颗心挑战高分，避开炸弹，在拆机柜试切。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`slice.mjs`](./slice.mjs) 可以看到滑动切割的几何处理。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
