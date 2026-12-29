# 四十二号太空港

[在 TapTap Play 游玩](https://play.taptap.com/g/jjbajj-spaceport-42) · [返回作品目录](../../README.md#spaceport42)

**装配与模拟 · 太空货运**

先把必运件和配重装上太空电梯，再顶着侧风上升。货台歪斜时挪动配重、制动减振，最后五秒稳住平台，按住接驳。

<p>
<a href="https://play.taptap.com/g/jjbajj-spaceport-42"><img src="./cover.webp" alt="四十二号太空港 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="四十二号太空港 · 太空货运实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="四十二号太空港 · 太空货运实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="四十二号太空港 · 太空货运实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点亮色必运件，再装货到最低吨位。灰卡按四成计价。
2. 向翘起侧拖配重，制动减振，夹紧护货。点偏载预览中转重心。
3. 最后五秒保持水平，按住接驳一秒。六班建成太空港。
4. 键盘 A D 配重，S 回中，空格制动，F 夹紧，E 接驳。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`rules.js`](./rules.js) 可以看到配货与运输关卡的规则。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
