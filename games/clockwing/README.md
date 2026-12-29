# 齿轮飞渡

[在 TapTap Play 游玩](https://play.taptap.com/g/5m6s2h-clockwing) · [返回作品目录](../../README.md#clockwing)

**节奏与反应 · 齿轮跳跃**

萤火虫搭着相互咬合的齿轮向上飞。进入青色弧段就可以起跳，压准金线能得双分。错过机会时，耐心等下一圈比抢跳更稳。

<p>
<a href="https://play.taptap.com/g/5m6s2h-clockwing"><img src="./cover.webp" alt="齿轮飞渡 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 萤火虫转进青弧时点任意处，电脑也可按空格。
2. 踩中金线得双分，连续三次补一颗心。
3. 错过可以等下一圈，乱点扣心，飞过十八轮获胜。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`timing.js`](./timing.js) 可以看到起跳时机和落点计算。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
