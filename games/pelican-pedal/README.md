# 飞骑鹈鹕

[在 TapTap Play 游玩](https://play.taptap.com/g/9j28jd-flying-pelican) · [返回作品目录](../../README.md#pelican-pedal)

**节奏与反应 · 单键飞行**

鹈鹕每得到一次点按就扇一次翅膀，松手后自然回落。用两次点按之间的间隔控制飞行弧线，从海港障碍间穿过。

<p>
<a href="https://play.taptap.com/g/9j28jd-flying-pelican"><img src="./cover.webp" alt="飞骑鹈鹕 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点一下屏幕，扇翅向上飞一段。
2. 不点自然回落，长按只飞一次。
3. 穿过海港障碍得分，碰撞即结束。
4. 电脑单击鼠标或轻按空格也能飞。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`physics.js`](./physics.js) 可以看到扇翅、重力和障碍碰撞。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`music/GeneralUser-LICENSE.txt`](./music/GeneralUser-LICENSE.txt)
