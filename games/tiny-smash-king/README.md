# 小小破坏王

[在 TapTap Play 游玩](https://play.taptap.com/p/s3r6fa-tiny-smash-king) · [返回作品目录](../../README.md#tiny-smash-king)

**战斗与成长 · 冲刺破坏**

披上红披风追着巴士跑，停步就会自动挥锤。蓄力冲过一整排障碍，把街道砸成彩虹糖，在相同破坏度下拼用时。

<p>
<a href="https://play.taptap.com/p/s3r6fa-tiny-smash-king"><img src="./cover.webp" alt="小小破坏王 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="小小破坏王 · 冲刺破坏实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="小小破坏王 · 冲刺破坏实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="小小破坏王 · 冲刺破坏实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 滑动屏幕移动，停下自动砸。
2. 按住冲刺键蓄力，松手冲刺。
3. 破坏度相同，用时短的赢。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/physics.js`](./src/physics.js) 可以看到碰撞与破坏物体的物理计算。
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

[`THREE-LICENSE.txt`](./THREE-LICENSE.txt)
