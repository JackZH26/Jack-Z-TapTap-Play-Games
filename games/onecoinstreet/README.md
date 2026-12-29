# 心动时刻

[在 TapTap Play 游玩](https://play.taptap.com/g/4b6gqn-heart-beat) · [返回作品目录](../../README.md#onecoinstreet)

**节奏与反应 · 弹射连击**

把笑脸币弹向街边招牌，瞄准变金的白圈，为下一跳选一台机台。集满爱心就得做决定，立刻收分，还是多撑两拍争取翻倍？

<p>
<a href="https://play.taptap.com/g/4b6gqn-heart-beat"><img src="./cover.webp" alt="心动时刻 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="心动时刻 · 弹射连击实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="心动时刻 · 弹射连击实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="心动时刻 · 弹射连击实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点机台发射，也可反向拉开后松手。
2. 白圈变金时点屏幕，点另一台还能指定去向。
3. 躲开红刺，掉到琴键时点一下救回。
4. 集满心后收分或再打两拍翻倍，菜单可进经典街。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`physics.js`](./physics.js) 可以看到硬币弹射轨迹与碰撞。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
