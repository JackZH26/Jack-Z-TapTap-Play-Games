# 温柔的麦克斯

[在 TapTap Play 游玩](https://play.taptap.com/g/675eqh-gentle-max) · [返回作品目录](../../README.md#gentle-max)

**驾驶与穿行 · 计时拉力**

从十种地貌里随机抽出六段赛道。漂移穿过蓝门，把氮气留给出弯的直道。赶上时限还能多拿技巧星，六段攒够八星夺杯。

<p>
<a href="https://play.taptap.com/g/675eqh-gentle-max"><img src="./cover.webp" alt="温柔的麦克斯 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点按或横拖转向，拾蓝罐后点氮气或按空格冲刺（最多存3罐）。
2. 限时过闸得一星，达成技巧得二星，零碰撞达时限冲三星。
3. 六段集满八星夺杯。打开执照可以更换车漆，也能选择单段竞速。
4. 接力从下段评星，奖杯按剩余完整赛段计算。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`race.js`](./race.js) 可以看到赛段计时和驾驶状态。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。
