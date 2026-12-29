# 我独自打怪

[在 TapTap Play 游玩](https://play.taptap.com/g/sxrhkr-solo-hunt) · [返回作品目录](../../README.md#solo-hunt)

**战斗与成长 · 装备构筑**

在怪群里跑出一条能串起三盏灯的路线，松手引发连爆。来不及串满时就收盾保命，穿过光门后再围绕七格装备搭配打法。

<p>
<a href="https://play.taptap.com/g/sxrhkr-solo-hunt"><img src="./cover.webp" alt="我独自打怪 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="我独自打怪 · 装备构筑实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="我独自打怪 · 装备构筑实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="我独自打怪 · 装备构筑实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 拖动行走自动普攻，停下自动放技能。
2. 擦亮一两盏灯收盾，串满三盏松手连爆。
3. 过光门换景，收集同系装备，花炉灰刻印强化。
4. 键盘可用 WASD 移动，空格暂停。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`combat.js`](./combat.js) 可以看到怪群战斗和伤害结算。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
