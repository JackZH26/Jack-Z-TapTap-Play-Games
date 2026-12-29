# 雪狐双径

[在 TapTap Play 游玩](https://play.taptap.com/g/jvce3x-frost-pair) · [返回作品目录](../../README.md#frostpair)

**观察与推理 · 双角色推演**

两只雪狐上下同行，左右却朝相反方向跑。借一棵松树挡住其中一只，让它们错开一步，躲开裂冰，同时踩亮两座灯台。

<p>
<a href="https://play.taptap.com/g/jvce3x-frost-pair"><img src="./cover.webp" alt="雪狐双径 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="雪狐双径 · 双角色推演实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="雪狐双径 · 双角色推演实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="雪狐双径 · 双角色推演实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 滑动或点方向键，两只狐狸上下同步，左右反向。
2. 树和边缘会挡住一只，避开红色裂冰。
3. 同时站上同色灯台即过关，可撤步、选关。
4. 最短路且不用提示或撤步得三星，电脑用方向键。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`logic.js`](./logic.js) 可以看到双狐的同步移动与阻挡规则。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
