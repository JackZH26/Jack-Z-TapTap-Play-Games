# 双钳守潮

[在 TapTap Play 游玩](https://play.taptap.com/g/6htp27-tideclaw) · [返回作品目录](../../README.md#tideclaw)

**节奏与反应 · 双钳接物**

左右挪动小螃蟹，让任意一只钳子接住金海星。紫海胆也在往下漂，得把它从两钳中间的空当放过去，连续守住十六波潮水。

<p>
<a href="https://play.taptap.com/g/6htp27-tideclaw"><img src="./cover.webp" alt="双钳守潮 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="双钳守潮 · 双钳接物实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="双钳守潮 · 双钳接物实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="双钳守潮 · 双钳接物实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 横拖蟹身或按左右键，让任意钳口对准金海星。
2. 紫海胆要从两钳之间或外侧放走，刺中或漏星都掉一心。
3. 撑过十六波，接得越准、连续越久越高分。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`tide.js`](./tide.js) 可以看到海星和海胆的下落波次。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
