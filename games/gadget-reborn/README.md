# 重生吧！电子君！

[在 TapTap Play 游玩](https://play.taptap.com/g/9y388e-gadget-reborn) · [返回作品目录](../../README.md#gadget-reborn)

**装配与模拟 · 电器装配**

观察空壳里的槽位，从内部零件开始装，拧紧螺丝后再合上外壳。十三台小电器都能重新运转，装错再拆会多花步数。

<p>
<a href="https://play.taptap.com/g/9y388e-gadget-reborn"><img src="./cover.webp" alt="重生吧！电子君！ 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="重生吧！电子君！ · 电器装配实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="重生吧！电子君！ · 电器装配实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="重生吧！电子君！ · 电器装配实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 拖动零件，或选好零件再点安装处。
2. 观察槽口，先装内部再盖上外壳。
3. 不限时，尝试步数越少星级越高。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`assembly.js`](./assembly.js) 可以看到零件安装和装配进度。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
