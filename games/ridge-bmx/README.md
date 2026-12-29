# 山野狂飙

[在 TapTap Play 游玩](https://play.taptap.com/g/b8gapb-ridge-rush) · [返回作品目录](../../README.md#ridge-bmx)

**驾驶与穿行 · 越野摩托**

骑着橙色摩托穿过林场和雪线，在车辙间切换、拾取星星。看清下一处障碍，倒木要跃过，横梁得贴地侧滑。

<p>
<a href="https://play.taptap.com/g/b8gapb-ridge-rush"><img src="./cover.webp" alt="山野狂飙 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="山野狂飙 · 越野摩托实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="山野狂飙 · 越野摩托实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="山野狂飙 · 越野摩托实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左右滑动切换车辙，上滑起跳，下滑贴地侧滑。
2. 换道避车，跳过倒木、落石和断沟，侧滑过横梁。
3. 每颗星星计 1 分，碰撞结束。电脑可用 WASD。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`trail.js`](./trail.js) 可以看到山道的路段和障碍安排。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`ASSETS.md`](./ASSETS.md) · [`LICENSE-Three.txt`](./LICENSE-Three.txt)
