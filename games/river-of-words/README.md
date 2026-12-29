# 孺子可教

[在 TapTap Play 游玩](https://play.taptap.com/p/4futnr-river-of-words) · [返回作品目录](../../README.md#river-of-words)

**观察与推理 · 汉字解谜**

驾着小红船沿河求学。点亮字灯、旋转字印、把诗句连起来，红船就会向前走。跟着金鲤绕个弯，还能到岸边读一则故事。

<p>
<a href="https://play.taptap.com/p/4futnr-river-of-words"><img src="./cover.webp" alt="孺子可教 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="孺子可教 · 汉字解谜实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="孺子可教 · 汉字解谜实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="孺子可教 · 汉字解谜实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点朱印进关，过关后跟着金线，点亮下一关。
2. 顺着字灯连句行舟，两岸的小故事可以选玩。
3. 跟着金鲤绕路收集更多词，点夫子可重听。
4. 用方向键挑灯，空格确认，P 键暂停。

## 从哪里读代码

- [`play.js`](./play.js) 是程序入口。
- [`lesson.js`](./lesson.js) 可以看到字灯关卡的答题和进度。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`fonts/Ma-OFL.txt`](./fonts/Ma-OFL.txt) · [`fonts/Noto-OFL.txt`](./fonts/Noto-OFL.txt) · [`packs/three-license.txt`](./packs/three-license.txt)
