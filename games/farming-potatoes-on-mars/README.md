# 我在火星种土豆

[在 TapTap Play 游玩](https://play.taptap.com/p/w5fgtp-farming-potatoes-on-mars) · [返回作品目录](../../README.md#farming-potatoes-on-mars)

**故事与远行 · 火星求生**

撤离船带走了土豆，却把你留在火星。开六轮车找零件、回收废水、修好电台，赶在第六天前联络队友，争取三票让飞船返航。

<p>
<a href="https://play.taptap.com/p/w5fgtp-farming-potatoes-on-mars"><img src="./cover.webp" alt="我在火星种土豆 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="我在火星种土豆 · 火星求生实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="我在火星种土豆 · 火星求生实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="我在火星种土豆 · 火星求生实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点火后左右修正，风暴中抢救补给。
2. 搜探测器修电台，种土豆并回收废水。
3. 第六日前接通飞船，争取三票后引导降落。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`game.js`](./game.js#L1809) 可以看到火箭起飞时的偏航、修正与失败判定。
- [`art/orbit.js`](./art/orbit.js) 包含场景渲染与模型加载代码。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
