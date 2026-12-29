# 行李天平

[在 TapTap Play 游玩](https://play.taptap.com/g/74q8eu-luggage-balance) · [返回作品目录](../../README.md#portersway)

**装配与模拟 · 杠杆平衡**

每装上一只行李箱，站台的重心都会变。观察金星预告，提前把金色支点挪过去。卸货时也别松手，连续稳住十八次才算过关。

<p>
<a href="https://play.taptap.com/g/74q8eu-luggage-balance"><img src="./cover.webp" alt="行李天平 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="行李天平 · 杠杆平衡实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="行李天平 · 杠杆平衡实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="行李天平 · 杠杆平衡实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 点按或左右拖动金轮，对准白针保持平衡。
2. 金星预告新重心，落箱前移过去得连击。
3. 提走箱子也会变重心，倾斜太久就会翻车。
4. 稳住十八次装卸，电脑用左右键或鼠标。

## 从哪里读代码

- [`main.js`](./main.js) 是程序入口。
- [`balance.js`](./balance.js) 可以看到行李重量和杠杆平衡。
- 网页入口是 [`index.html`](./index.html)。

## 本地运行

在当前游戏目录启动一个静态服务器。下面以 Python 3 为例。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`LICENSE-Three.txt`](./LICENSE-Three.txt)
