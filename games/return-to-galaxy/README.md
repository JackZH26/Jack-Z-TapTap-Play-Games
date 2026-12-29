# 重返银河

[在 TapTap Play 游玩](https://play.taptap.com/g/6efs6e-return-to-galaxy) · [返回作品目录](../../README.md#return-to-galaxy)

**战斗与成长 · 平台探索**

在掌机画面里接管角色，边跳边射击。普通子弹打不动的障碍就换导弹，遇到狭窄通道则变成小球滚进去，探索十二个关卡。

<p>
<a href="https://play.taptap.com/g/6efs6e-return-to-galaxy"><img src="./cover.webp" alt="重返银河 封面，点击游玩" width="31%"></a>
<a href="./screenshots/01.jpg"><img src="./screenshots/01.jpg" alt="重返银河 · 平台探索实机截图 1" width="21%"></a>
<a href="./screenshots/02.jpg"><img src="./screenshots/02.jpg" alt="重返银河 · 平台探索实机截图 2" width="21%"></a>
<a href="./screenshots/03.jpg"><img src="./screenshots/03.jpg" alt="重返银河 · 平台探索实机截图 3" width="21%"></a>
</p>

## 怎么玩

1. 左侧摇杆移动，A 跳跃，B 射击。
2. 用导弹破坏障碍，变成小球后可以穿过狭窄通道。
3. 电脑端可用方向键移动，配合空格、J 和 K 操作。

## 从哪里读代码

- [`source/app.js`](./source/app.js) 是程序入口。
- [`scripts/main.lua`](./scripts/main.lua) 可以看到Lua 游戏循环与关卡状态。
- [`scripts/game/`](./scripts/game/) 存放角色、物理、战斗和关卡脚本。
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

[`scripts/rendering/CreditsRenderer.lua`](./scripts/rendering/CreditsRenderer.lua) · [`THIRD-PARTY-NOTICES.txt`](./THIRD-PARTY-NOTICES.txt) · [`WASMOON-LICENSE.txt`](./WASMOON-LICENSE.txt)
