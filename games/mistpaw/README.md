# 雾桥爪印

[在 TapTap Play 游玩](https://play.taptap.com/g/d8zd5v-mistpaw) · [返回作品目录](../../README.md#mistpaw)

**观察与推理 · 路径记忆**

起跳前记住云桥上的金色爪印。爪印一消失，就得凭记忆在每排三个落点中选一个。两次摇铃能照亮前路，留到雾最浓时再用。

<p>
<a href="https://play.taptap.com/g/d8zd5v-mistpaw"><img src="./cover.webp" alt="雾桥爪印 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="雾桥爪印 · 路径记忆实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="雾桥爪印 · 路径记忆实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="雾桥爪印 · 路径记忆实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 看清全部金爪，再点最近一排的金爪起跳。
2. 起跳后爪印消失，每次选左中右一列。
3. 每局两次摇铃重照，省铃过桥有额外分。
4. 电脑用 A S D 或方向左右和空格，B 摇铃。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`path.js`](./path.js) 可以看到桥上各排落点的生成。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
