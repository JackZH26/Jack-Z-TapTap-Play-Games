# 吕布战三英

[在 TapTap Play 游玩](https://play.taptap.com/p/ypxjyr-lu-bu-vs-the-three-heroes) · [返回作品目录](../../README.md#lu-bu-vs-the-three-heroes)

**战斗与成长 · 马上格斗**

骑赤兔追击三英，按住出戟，从马背上扫过敌阵。看见金光再格挡反击，遇到怒喝就冲锋脱身，尽快击破三将。

<p>
<a href="https://play.taptap.com/p/ypxjyr-lu-bu-vs-the-three-heroes"><img src="./cover.webp" alt="吕布战三英 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="吕布战三英 · 马上格斗实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="吕布战三英 · 马上格斗实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="吕布战三英 · 马上格斗实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左手控马，按住出戟追击。
2. 金闪时点格挡，再出戟反击。
3. 冲锋避开怒喝，击破三将拼用时。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/sim.js`](./src/sim.js) 可以看到骑乘战斗的状态与判定。
- 构建配置见 [`build.mjs`](./build.mjs) 和 [`package.json`](./package.json)。

## 本地运行

使用 Node.js 24、npm 和 Python 3。在当前游戏目录执行以下命令。

```sh
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`assets/OFL.txt`](./assets/OFL.txt) · [`THREE-LICENSE.txt`](./THREE-LICENSE.txt)
