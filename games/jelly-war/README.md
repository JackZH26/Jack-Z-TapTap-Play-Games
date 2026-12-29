# 蛋仔向前冲

[在 TapTap Play 游玩](https://play.taptap.com/g/6qu2qs-egg-squad-go) · [返回作品目录](../../README.md#jelly-war)

**战斗与成长 · 合成布阵**

转动转盘招募蛋仔，把三只同名同星的伙伴合成一只高星伙伴。前排留给能扛的近战，后排留给施法者，再根据下一波对手换位。

<p>
<a href="https://play.taptap.com/g/6qu2qs-egg-squad-go"><img src="./cover.webp" alt="蛋仔向前冲 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点击底部的 Spin 转动转盘，领取奖励后自动迎战下一波。
2. 招募或训练事件从三个选项中选一个。
3. 三只同名同星伙伴合成升星，最高三星。
4. 把近战拖到前排，把远程放进后排三格。可以回营地补员。

## 从哪里读代码

- [`app.js`](./app.js) 是程序入口。
- [`combat.js`](./combat.js) 可以看到蛋仔队伍的战斗结算。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
