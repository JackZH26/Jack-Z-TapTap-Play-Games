# 河豚喷泉

[在 TapTap Play 游玩](https://play.taptap.com/g/6xvh2t-pearl-puff) · [返回作品目录](../../README.md#pearlpuff)

**节奏与反应 · 水流接力**

轻点三列喷泉，把河豚托向下一颗珍珠。贴近刺礁再起跳能拿更多分，越往后下沉越快，最后四颗珍珠还会游动。

<p>
<a href="https://play.taptap.com/g/6xvh2t-pearl-puff"><img src="./cover.webp" alt="河豚喷泉 封面，点击游玩" width="23%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="河豚喷泉 · 水流接力实机截图 1" width="22%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="河豚喷泉 · 水流接力实机截图 2" width="22%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="河豚喷泉 · 水流接力实机截图 3" width="22%"></a>
</p>

## 怎么玩

1. 点左中右任一列，水流把河豚托向那一列。键盘用 A S D。
2. 追到珍珠得分，出现感叹号后越晚起跳，加分越高。碰红刺损一颗心。
3. 每四珠下沉加速，留意最后四颗游动的珠子。集满十二颗获胜。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`tide.js`](./tide.js) 可以看到水流托举与下落。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
