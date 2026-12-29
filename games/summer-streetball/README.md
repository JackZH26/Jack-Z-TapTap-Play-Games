# 夏日街篮

[在 TapTap Play 游玩](https://play.taptap.com/g/3nqakb-summer-streetball) · [返回作品目录](../../README.md#summer-streetball)

**球场与竞技 · 三人篮球**

在海边打三对三。借队友掩护突破，滑动传球后直接接管接球队员。防守扑来时先假投，等空位出现再压准绿区出手。

<p>
<a href="https://play.taptap.com/g/3nqakb-summer-streetball"><img src="./cover.webp" alt="夏日街篮 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="夏日街篮 · 三人篮球实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="夏日街篮 · 三人篮球实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="夏日街篮 · 三人篮球实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左手移动，右手点突破，滑动传球指定队友。
2. 按住投篮，绿区松手。轻点假投。
3. 抢断后反向快攻，传球后自动控制接球队员。
4. 全场90秒，先得15分或到时领先胜。暂停可切半场。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/match.js`](./src/match.js) 可以看到攻防切换、投篮与球权变化。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`vendor/LICENSE-Three.txt`](./vendor/LICENSE-Three.txt)
