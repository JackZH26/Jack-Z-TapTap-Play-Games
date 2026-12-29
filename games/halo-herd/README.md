# 萌龙大作战

[在 TapTap Play 游玩](https://play.taptap.com/g/v5fb2b-cute-dragon-battle) · [返回作品目录](../../README.md#halo-herd)

**球场与竞技 · 追逐吞食**

带幼龙吃果实长大，看准距离分裂扑食。冲刺会丢掉果实，分身也要等一段时间才能聚拢，五分钟结束时比的是总质量。

<p>
<a href="https://play.taptap.com/g/v5fb2b-cute-dragon-battle"><img src="./cover.webp" alt="萌龙大作战 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="萌龙大作战 · 追逐吞食实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="萌龙大作战 · 追逐吞食实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="萌龙大作战 · 追逐吞食实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 拖摇杆追绿圈、躲红圈，吃果实长大。
2. 左键冲刺会掉果，右键分裂向前扑。
3. 分身八秒后松杆聚拢，五分钟比总质量。
4. 电脑端用 WASD 移动，空格冲刺，E 分裂。同一浏览器的多个标签页可通过 SharedWorker 加入同一局，浏览器需支持该功能。

## 从哪里读代码

- [`game.js`](./game.js) 是程序入口。
- [`motion.js`](./motion.js) 可以看到幼龙在移动时的身体姿态。
- [`shared.js`](./shared.js) 在同源标签页之间共享房间。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
