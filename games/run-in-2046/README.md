# 跑酷2046

[在 TapTap Play 游玩](https://play.taptap.com/g/j3ys7c-run-in-2046) · [返回作品目录](../../README.md#run-in-2046)

**驾驶与穿行 · 高空跑酷**

在四座高空街区间连续换道、跳跃和滑铲。走上弧墙或挂住滑索后，等到末端再起跳，把脱离动作变成一次特技。

<p>
<a href="https://play.taptap.com/g/j3ys7c-run-in-2046"><img src="./cover.webp" alt="跑酷2046 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="跑酷2046 · 高空跑酷实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="跑酷2046 · 高空跑酷实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="跑酷2046 · 高空跑酷实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 打开即跑，左右滑动选路，向上跳跃，向下滑铲。
2. 在弧墙或滑索末端上滑，争取脱离特技。
3. 穿过枢纽进入更快的下一圈，撞障或坠落结算积分。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`course.js`](./course.js) 可以看到跑道推进、越障与计分事件。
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
