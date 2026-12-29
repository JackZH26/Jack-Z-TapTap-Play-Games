# 骑到世界尽头

[在 TapTap Play 游玩](https://play.taptap.com/p/gjecev-ride-to-the-end) · [返回作品目录](../../README.md#ride-to-the-end)

**驾驶与穿行 · 公路漫游**

朝地平线上的巨月骑行。小鹿过路时收油，再从鹿群身后绕过去，别漏看落在最后的幼崽。安全骑得越远，沿途手记就越丰富。

<p>
<a href="https://play.taptap.com/p/gjecev-ride-to-the-end"><img src="./cover.webp" alt="骑到世界尽头 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="骑到世界尽头 · 公路漫游实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="骑到世界尽头 · 公路漫游实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="骑到世界尽头 · 公路漫游实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 上滑加速，下滑减速或停车。
2. 左右滑绕到动物身后，注意落在最后的幼崽。
3. 安全骑行的公里数就是得分，暂停可翻看沿途手记。

## 从哪里读代码

- [`src/main.js`](./src/main.js) 是程序入口。
- [`src/sky-timing.js`](./src/sky-timing.js) 可以看到沿途天色变化的节奏。
- 构建配置见 [`vite.config.js`](./vite.config.js) 和 [`package.json`](./package.json)。

## 本地运行

使用 Node.js 24、npm 和 Python 3。在当前游戏目录执行以下命令。

```sh
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器中打开 [本地游戏](http://127.0.0.1:8000/)。结束时在终端按 `Ctrl+C`。

## 素材与依赖

[`THREE-LICENSE.txt`](./THREE-LICENSE.txt) · [`VRM-LICENSE.txt`](./VRM-LICENSE.txt)
