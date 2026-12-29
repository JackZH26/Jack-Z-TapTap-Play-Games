# 猫爪有鱼

[在 TapTap Play 游玩](https://play.taptap.com/g/rnswzd-paw-fishing) · [返回作品目录](../../README.md#cindy-fishing)

**球场与竞技 · 张力钓鱼**

看浮漂沉下去再按住收线，指针触到斜纹区就松手卸力。每条航线只有三竿机会，试着在五条航线上收齐六十种鱼。

<p>
<a href="https://play.taptap.com/g/rnswzd-paw-fishing"><img src="./cover.webp" alt="猫爪有鱼 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点一下抛竿，漂尖沉下时按住，电脑可用空格。
2. 碰到斜纹就松手，指针回绿再收线。
3. 在钓场选择三竿航线，在鱼册里追踪还没钓到的鱼。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`input.js`](./input.js) 可以看到从抛竿、咬钩到收线的输入处理。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
