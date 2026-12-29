# 蚀痕

[在 TapTap Play 游玩](https://play.taptap.com/g/dkctxq-eclipse-scar) · [返回作品目录](../../README.md#eclipse-scar)

**战斗与成长 · 擦身反击**

贴着敌人的攻击掠过，收集三道影子，再松手让影子一起回爆。也可以只攒两道影子，等红印将熄时打出剑返，逐室夺回四枚印记。

<p>
<a href="https://play.taptap.com/g/dkctxq-eclipse-scar"><img src="./cover.webp" alt="蚀痕 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="蚀痕 · 擦身反击实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="蚀痕 · 擦身反击实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="蚀痕 · 擦身反击实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 拖动或按方向键移动，靠近敌人会自动攻击。攒三影后松手回爆。
2. 双影时在红印末拍松手剑返。按闪现或 Shift 躲避。
3. 点击换武与武器技，或按数字 1 至 4 换武，E 出招。
4. 击败每室末波首领，走入墙上的传送门。集齐四印进入黑日铸狱。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/game/combat.js`](./src/game/combat.js) 可以看到战斗中的动作、伤害与反馈。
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

[`LICENSES.md`](./LICENSES.md)
