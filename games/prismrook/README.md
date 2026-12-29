# 星匣对影

[在 TapTap Play 游玩](https://play.taptap.com/g/mggf7p-star-vault) · [返回作品目录](../../README.md#prismrook)

**观察与推理 · 空间投影**

每次把悬空的红宝石星簇转动九十度。长按看清前后层，利用重叠的星只占一孔的规则，填满青色孔位又不留下多余的星。

<p>
<a href="https://play.taptap.com/g/mggf7p-star-vault"><img src="./cover.webp" alt="星匣对影 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="星匣对影 · 空间投影实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="星匣对影 · 空间投影实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="星匣对影 · 空间投影实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 上下左右滑动，或点箭头、按方向键转九十度。
2. 长按看前后层，重叠只占一孔，填满青孔且不留余星。
3. 十二锁逐步收紧步数，最短解双分，求提示会扣奖励。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`locks.js`](./locks.js) 可以看到星锁关卡、步数与奖励。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
