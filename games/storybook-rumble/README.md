# 童话镇大乱斗

[在 TapTap Play 游玩](https://play.taptap.com/g/cx46n8-storybook-rumble) · [返回作品目录](../../README.md#storybook-rumble)

**球场与竞技 · 八人混战**

和七名对手在童话街区抢糖晶。靠蓄力改变普攻的出手时机，拖动瞄准，留一次闪现躲过包围，争取成为最后站着的人。

<p>
<a href="https://play.taptap.com/g/cx46n8-storybook-rumble"><img src="./cover.jpg" alt="童话镇大乱斗 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="童话镇大乱斗 · 八人混战实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="童话镇大乱斗 · 八人混战实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="童话镇大乱斗 · 八人混战实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左手摇杆移动，右手点按普攻。
2. 按住普攻蓄力，拖动瞄准，松手出招。
3. 大招充满后释放，活到最后夺冠。
4. 点闪现向前跳 5 个身位，冷却 10 秒。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/sim.js`](./src/sim.js) 可以看到角色移动、攻击与对局模拟。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`src/vendor/LICENSE-Three.txt`](./src/vendor/LICENSE-Three.txt)
