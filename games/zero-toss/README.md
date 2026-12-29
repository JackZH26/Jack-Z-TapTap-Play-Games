# 欢乐躲避球

[在 TapTap Play 游玩](https://play.taptap.com/g/cg9mdg-happy-dodgeball) · [返回作品目录](../../README.md#zero-toss)

**球场与竞技 · 团队躲避球**

横划闪身躲球，空手轻点接杀，救回场外的队友。拿到球再选角度蓄力投出，或交给位置更好的同伴。三局两胜。

<p>
<a href="https://play.taptap.com/g/cg9mdg-happy-dodgeball"><img src="./cover.webp" alt="欢乐躲避球 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 横拖移动，快速横划闪身。
2. 持球按稳后左右选角，松手投掷。
3. 空手轻点接杀，持球点传给队友。
4. 每局 50 秒，先赢两局获胜。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/match.js`](./src/match.js) 可以看到投球、闪避与接球的回合逻辑。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`vendor/LICENSE-Three.txt`](./vendor/LICENSE-Three.txt)
