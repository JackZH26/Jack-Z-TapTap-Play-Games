# 四季狙击

[在 TapTap Play 游玩](https://play.taptap.com/g/wd4v57-four-seasons-sniper) · [返回作品目录](../../README.md#season-trace)

**战斗与成长 · 观察狙击**

在四季变换的度假村里找出伪装的目标。先对照悬赏单观察人群和接头动作，开镜微调，再决定何时扣下扳机。

<p>
<a href="https://play.taptap.com/g/wd4v57-four-seasons-sniper"><img src="./cover.webp" alt="四季狙击 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="四季狙击 · 观察狙击实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="四季狙击 · 观察狙击实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="四季狙击 · 观察狙击实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 认准悬赏目标，点人物开镜，按开火。
2. 双指变焦，滑动微调。爆头有额外赏金。
3. 点左下枪名进入军械库，升级或装备消音器。
4. Z 开关镜，空格开火，Q 换季，E 触发信号。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`cases.js`](./cases.js) 可以看到悬赏关卡与目标安排。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`vendor/THREE-LICENSE.txt`](./vendor/THREE-LICENSE.txt)
