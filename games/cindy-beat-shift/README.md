# Cindy 的夏天

[在 TapTap Play 游玩](https://play.taptap.com/g/w9s422-cindy-s-summer) · [返回作品目录](../../README.md#cindy-beat-shift)

**节奏与反应 · 四轨音游**

看准音符底边碰到判定线的瞬间敲下对应一列。遇到双箭头就同时按下，长条要按到尾，命中星标还能抓拍一张造型照。

<p>
<a href="https://play.taptap.com/g/w9s422-cindy-s-summer"><img src="./cover.webp" alt="Cindy 的夏天 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 箭头底边触线时点同一列，长条按住到尾。
2. 双箭头同时点，击中星标抓拍造型。
3. 暂停可调速或选曲，电脑按 D F J K。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`rules.js`](./rules.js) 可以看到四轨谱面与命中判定。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
