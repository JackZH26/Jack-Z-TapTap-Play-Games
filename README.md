# 如何在一周内制作 50 款类别不同的游戏，并上架 TapTap Play

**Jack Z TapTap Play Games**　·　50 款游戏　·　7 个玩法分组　·　150 张游玩截图

一次划动能把一台电器切成两半。换个方向思考，玩家也可以把零件一件件装回去。 试试[毁灭吧！电子君！](#gadget-slice)和[重生吧！电子君！](#gadget-reborn)，一个考验出刀的时机，一个考验装配的顺序。

[按玩法选游戏](#library)　·　[七天制作计划](#week)　·　[本地运行](#local)　·　[素材与依赖](#credits)

这里整理的是各款游戏的独立浏览器版源码和运行所需的素材。公开游玩页指向 TapTap Play 上的版本，本地版移除了平台接入。存档、排行榜、联机功能和线上进度可能有所不同。

<a id="library"></a>
## 按玩法选游戏

点游戏名跳到对应图集，点封面直接游玩，点截图查看原图。每个源码目录都有操作说明和代码导读。

**[驾驶与穿行](#cat-road)　9 款**  
[骑到世界尽头](#ride-to-the-end) · [我在手机玩欧卡](#mobile-euro-truck) · [跑酷2046](#run-in-2046) · [温柔的麦克斯](#gentle-max) · [重庆夜骑](#chongqing-night-ride) · [飞越陆家嘴](#breakline) · [小奶猫下高架](#kitten-on-the-overpass) · [山野狂飙](#ridge-bmx) · [云轨快递](#cloudpost)

**[战斗与成长](#cat-fight)　7 款**  
[蚀痕](#eclipse-scar) · [小小破坏王](#tiny-smash-king) · [蛋仔向前冲](#jelly-war) · [吕布战三英](#lu-bu-vs-the-three-heroes) · [四季狙击](#season-trace) · [我独自打怪](#solo-hunt) · [重返银河](#return-to-galaxy)

**[球场与竞技](#cat-sport)　5 款**  
[童话镇大乱斗](#storybook-rumble) · [夏日街篮](#summer-streetball) · [猫爪有鱼](#cindy-fishing) · [萌龙大作战](#halo-herd) · [欢乐躲避球](#zero-toss)

**[装配与模拟](#cat-make)　7 款**  
[毁灭吧！电子君！](#gadget-slice) · [不冲干净不舒服](#rinse-it-clean) · [321！点火！](#firstorbit) · [重生吧！电子君！](#gadget-reborn) · [一刀成器](#kilncurve) · [行李天平](#portersway) · [四十二号太空港](#spaceport42)

**[观察与推理](#cat-puzzle)　8 款**  
[孺子可教](#river-of-words) · [琥珀关](#amberpass) · [雪狐双径](#frostpair) · [金脉小火车](#giltspur) · [雾桥爪印](#mistpaw) · [棱光接力](#prismrelay) · [星匣对影](#prismrook) · [雨巷弦灯](#wirechime)

**[节奏与反应](#cat-timing)　8 款**  
[海上列车](#cape-express) · [齿轮飞渡](#clockwing) · [月港缓降](#lunabell) · [心动时刻](#onecoinstreet) · [河豚喷泉](#pearlpuff) · [双钳守潮](#tideclaw) · [Cindy 的夏天](#cindy-beat-shift) · [飞骑鹈鹕](#pelican-pedal)

**[故事与远行](#cat-story)　6 款**  
[可可的森林冒险](#coco-forest-adventure) · [空车](#empty-cab) · [Peter的平行宇宙](#peters-parallel-worlds) · [我在火星种土豆](#farming-potatoes-on-mars) · [我在夜里开滴滴](#night-taxi) · [我在夜里开滴滴 2](#night-taxi-2)

<a id="week"></a>
## 如何安排这一周

这是一份可以照着安排的七天制作计划。把一周留给原型、打磨和提交，平台审核时间另计。每天都应有一批作品能从开局玩到结算，未通过检查的作品继续返工。

| 时间 | 要做的事 | 判断是否可以进入下一步 |
| --- | --- | --- |
| 第 1 天 | 写下 50 个不同的玩家动作。给每个动作配一个目标和一次失败，例如接住、躲开、对齐或松手。 | 把标题和角色图遮住，还能说清两款游戏的区别。 |
| 第 2 天 | 做共用的输入、画面缩放、暂停和存档。每类先挑一个原型，只留一次最重要的操作。 | 在手机大小的窗口里，不读长教程也能开始。 |
| 第 3 天 | 先做驾驶、动作和球类。逐个调整惯性、碰撞范围和动作预告。 | 玩家能看出是出手太早、太晚，还是走位不对。 |
| 第 4 天 | 做推理、装配和模拟。先手工走通一条解法，再从这条解法设计限制。 | 给熟手一条更短的路，也给新手一次撤销或重试的机会。 |
| 第 5 天 | 完成故事和节奏玩法，补足各款的首局、进阶目标和结算。 | 两局之间至少有一个值得改变的选择。 |
| 第 6 天 | 在不同尺寸下用触屏和键鼠试玩，局中转屏、退到后台再回来。逐款核对依赖、素材来源和授权。 | 同一局能接着玩，输掉后能重新开始，画面与触点仍对齐。 |
| 第 7 天 | 用最终版本截取画面，准备封面、游玩说明和游戏包。分批提交，获批后从公开页面回到游戏。 | 逐一核对标题、封面和游玩链接，记录对应源码版本。 |

<a id="local"></a>
## 本地运行

从仓库根目录执行下面任意一组命令。示例使用 Python 3 提供本地静态服务，构建型项目另需 Node.js 和 npm，验证时使用 Node.js 24。

**直接运行 · 39 款**  
以《雪狐双径》为例，目录里有 `index.html` 且没有 `package.json`。

```sh
cd games/frostpair
python -m http.server 8000 --bind 127.0.0.1
```

**先构建再运行 · 11 款**  
以《飞越陆家嘴》为例，依赖和构建步骤由各目录的 `package.json` 定义。

```sh
cd games/breakline
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

启动后打开 [本地游戏](http://127.0.0.1:8000/)。要切换游戏，用 `Ctrl+C` 停止服务，回到仓库根目录后换一个游戏目录。部分浏览器会限制直接打开 HTML 时的模块和资源加载，请使用本地服务。

<a id="cat-road"></a>
## 驾驶与穿行

看路、找空隙，选一条自己的路线。

<a id="ride-to-the-end"></a>
### 骑到世界尽头　·　公路漫游

[在 TapTap Play 游玩](https://play.taptap.com/p/gjecev-ride-to-the-end)　·　[`games/ride-to-the-end/`](./games/ride-to-the-end/)

朝地平线上的巨月骑行。小鹿过路时收油，再从鹿群身后绕过去，别漏看落在最后的幼崽。安全骑得越远，沿途手记就越丰富。

<p>
<a href="https://play.taptap.com/p/gjecev-ride-to-the-end"><img src="./games/ride-to-the-end/cover.webp" alt="骑到世界尽头 封面，点击游玩" width="31%"></a>
<a href="./games/ride-to-the-end/screenshots/01.jpg"><img src="./games/ride-to-the-end/screenshots/01.jpg" alt="骑到世界尽头 · 公路漫游实机截图 1" width="21%"></a>
<a href="./games/ride-to-the-end/screenshots/02.jpg"><img src="./games/ride-to-the-end/screenshots/02.jpg" alt="骑到世界尽头 · 公路漫游实机截图 2" width="21%"></a>
<a href="./games/ride-to-the-end/screenshots/03.jpg"><img src="./games/ride-to-the-end/screenshots/03.jpg" alt="骑到世界尽头 · 公路漫游实机截图 3" width="21%"></a>
</p>

<a id="mobile-euro-truck"></a>
### 我在手机玩欧卡　·　卡车巡航

[在 TapTap Play 游玩](https://play.taptap.com/g/3shca5-euro-truck-drive)　·　[`games/mobile-euro-truck/`](./games/mobile-euro-truck/)

开着卡车穿过南法雨幕。左滑借道，等整辆货车都落到身后再并回右道。一次干净的超越能给行车手账添一枚印章。

<p>
<a href="https://play.taptap.com/g/3shca5-euro-truck-drive"><img src="./games/mobile-euro-truck/cover.webp" alt="我在手机玩欧卡 封面，点击游玩" width="31%"></a>
<a href="./games/mobile-euro-truck/screenshots/01.jpg"><img src="./games/mobile-euro-truck/screenshots/01.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 1" width="21%"></a>
<a href="./games/mobile-euro-truck/screenshots/02.jpg"><img src="./games/mobile-euro-truck/screenshots/02.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 2" width="21%"></a>
<a href="./games/mobile-euro-truck/screenshots/03.jpg"><img src="./games/mobile-euro-truck/screenshots/03.jpg" alt="我在手机玩欧卡 · 卡车巡航实机截图 3" width="21%"></a>
</p>

<a id="run-in-2046"></a>
### 跑酷2046　·　高空跑酷

[在 TapTap Play 游玩](https://play.taptap.com/g/j3ys7c-run-in-2046)　·　[`games/run-in-2046/`](./games/run-in-2046/)

在四座高空街区间连续换道、跳跃和滑铲。走上弧墙或挂住滑索后，等到末端再起跳，把脱离动作变成一次特技。

<p>
<a href="https://play.taptap.com/g/j3ys7c-run-in-2046"><img src="./games/run-in-2046/cover.webp" alt="跑酷2046 封面，点击游玩" width="31%"></a>
<a href="./games/run-in-2046/screenshots/01.jpg"><img src="./games/run-in-2046/screenshots/01.jpg" alt="跑酷2046 · 高空跑酷实机截图 1" width="21%"></a>
<a href="./games/run-in-2046/screenshots/02.jpg"><img src="./games/run-in-2046/screenshots/02.jpg" alt="跑酷2046 · 高空跑酷实机截图 2" width="21%"></a>
<a href="./games/run-in-2046/screenshots/03.jpg"><img src="./games/run-in-2046/screenshots/03.jpg" alt="跑酷2046 · 高空跑酷实机截图 3" width="21%"></a>
</p>

<a id="gentle-max"></a>
### 温柔的麦克斯　·　计时拉力

[在 TapTap Play 游玩](https://play.taptap.com/g/675eqh-gentle-max)　·　[`games/gentle-max/`](./games/gentle-max/)

从十种地貌里随机抽出六段赛道。漂移穿过蓝门，把氮气留给出弯的直道。赶上时限还能多拿技巧星，六段攒够八星夺杯。

<p>
<a href="https://play.taptap.com/g/675eqh-gentle-max"><img src="./games/gentle-max/cover.webp" alt="温柔的麦克斯 封面，点击游玩" width="31%"></a>
<a href="./games/gentle-max/screenshots/01.jpg"><img src="./games/gentle-max/screenshots/01.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 1" width="21%"></a>
<a href="./games/gentle-max/screenshots/02.jpg"><img src="./games/gentle-max/screenshots/02.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 2" width="21%"></a>
<a href="./games/gentle-max/screenshots/03.jpg"><img src="./games/gentle-max/screenshots/03.jpg" alt="温柔的麦克斯 · 计时拉力实机截图 3" width="21%"></a>
</p>

<a id="chongqing-night-ride"></a>
### 重庆夜骑　·　城市速降

[在 TapTap Play 游玩](https://play.taptap.com/g/gu7ngf-chongqing-night-ride)　·　[`games/chongqing-night-ride/`](./games/chongqing-night-ride/)

沿重庆的穿楼列车冲下石梯，穿过夜市再骑回天台。在双黄线旁起跳越过矮栏，遇到青色高墙就要提前给转向留出距离。

<p>
<a href="https://play.taptap.com/g/gu7ngf-chongqing-night-ride"><img src="./games/chongqing-night-ride/cover.webp" alt="重庆夜骑 封面，点击游玩" width="31%"></a>
<a href="./games/chongqing-night-ride/screenshots/01.jpg"><img src="./games/chongqing-night-ride/screenshots/01.jpg" alt="重庆夜骑 · 城市速降实机截图 1" width="21%"></a>
<a href="./games/chongqing-night-ride/screenshots/02.jpg"><img src="./games/chongqing-night-ride/screenshots/02.jpg" alt="重庆夜骑 · 城市速降实机截图 2" width="21%"></a>
<a href="./games/chongqing-night-ride/screenshots/03.jpg"><img src="./games/chongqing-night-ride/screenshots/03.jpg" alt="重庆夜骑 · 城市速降实机截图 3" width="21%"></a>
</p>

<a id="breakline"></a>
### 飞越陆家嘴　·　绳索摆荡

[在 TapTap Play 游玩](https://play.taptap.com/g/p4ef35-fly-over-lujiazui)　·　[`games/breakline/`](./games/breakline/)

把绳索挂上上海的地标，借下坠提速，回升时松手抛飞。下一根绳挂在哪里，决定了能否拐过楼角、顺路收下星章。

<p>
<a href="https://play.taptap.com/g/p4ef35-fly-over-lujiazui"><img src="./games/breakline/cover.webp" alt="飞越陆家嘴 封面，点击游玩" width="31%"></a>
<a href="./games/breakline/screenshots/01.jpg"><img src="./games/breakline/screenshots/01.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 1" width="21%"></a>
<a href="./games/breakline/screenshots/02.jpg"><img src="./games/breakline/screenshots/02.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 2" width="21%"></a>
<a href="./games/breakline/screenshots/03.jpg"><img src="./games/breakline/screenshots/03.jpg" alt="飞越陆家嘴 · 绳索摆荡实机截图 3" width="21%"></a>
</p>

<a id="kitten-on-the-overpass"></a>
### 小奶猫下高架　·　车流穿行

[在 TapTap Play 游玩](https://play.taptap.com/p/xbmjdj-kitten-on-the-overpass)　·　[`games/kitten-on-the-overpass/`](./games/kitten-on-the-overpass/)

小奶猫困在雨夜的高架上。轻滑一步先挪到虚线处，看橙色转向灯，等长车的车尾完全通过再迈出第二步。

<p>
<a href="https://play.taptap.com/p/xbmjdj-kitten-on-the-overpass"><img src="./games/kitten-on-the-overpass/cover.webp" alt="小奶猫下高架 封面，点击游玩" width="31%"></a>
<a href="./games/kitten-on-the-overpass/screenshots/01.jpg"><img src="./games/kitten-on-the-overpass/screenshots/01.jpg" alt="小奶猫下高架 · 车流穿行实机截图 1" width="21%"></a>
<a href="./games/kitten-on-the-overpass/screenshots/02.jpg"><img src="./games/kitten-on-the-overpass/screenshots/02.jpg" alt="小奶猫下高架 · 车流穿行实机截图 2" width="21%"></a>
<a href="./games/kitten-on-the-overpass/screenshots/03.jpg"><img src="./games/kitten-on-the-overpass/screenshots/03.jpg" alt="小奶猫下高架 · 车流穿行实机截图 3" width="21%"></a>
</p>

<a id="ridge-bmx"></a>
### 山野狂飙　·　越野摩托

[在 TapTap Play 游玩](https://play.taptap.com/g/b8gapb-ridge-rush)　·　[`games/ridge-bmx/`](./games/ridge-bmx/)

骑着橙色摩托穿过林场和雪线，在车辙间切换、拾取星星。看清下一处障碍，倒木要跃过，横梁得贴地侧滑。

<p>
<a href="https://play.taptap.com/g/b8gapb-ridge-rush"><img src="./games/ridge-bmx/cover.webp" alt="山野狂飙 封面，点击游玩" width="31%"></a>
<a href="./games/ridge-bmx/screenshots/01.jpg"><img src="./games/ridge-bmx/screenshots/01.jpg" alt="山野狂飙 · 越野摩托实机截图 1" width="21%"></a>
<a href="./games/ridge-bmx/screenshots/02.jpg"><img src="./games/ridge-bmx/screenshots/02.jpg" alt="山野狂飙 · 越野摩托实机截图 2" width="21%"></a>
<a href="./games/ridge-bmx/screenshots/03.jpg"><img src="./games/ridge-bmx/screenshots/03.jpg" alt="山野狂飙 · 越野摩托实机截图 3" width="21%"></a>
</p>

<a id="cloudpost"></a>
### 云轨快递　·　滑翔竞速

[在 TapTap Play 游玩](https://play.taptap.com/g/cyv7k2-cloudpost)　·　[`games/cloudpost/`](./games/cloudpost/)

驾驶邮包沿着云轨滑行。越过轨道厚边就能展开纸翼，在空中修正方向，顺着下层滑道落地，抄近路赶到邮局。

<p>
<a href="https://play.taptap.com/g/cyv7k2-cloudpost"><img src="./games/cloudpost/cover.webp" alt="云轨快递 封面，点击游玩" width="31%"></a>
<a href="./games/cloudpost/screenshots/01.jpg"><img src="./games/cloudpost/screenshots/01.jpg" alt="云轨快递 · 滑翔竞速实机截图 1" width="21%"></a>
<a href="./games/cloudpost/screenshots/02.jpg"><img src="./games/cloudpost/screenshots/02.jpg" alt="云轨快递 · 滑翔竞速实机截图 2" width="21%"></a>
<a href="./games/cloudpost/screenshots/03.jpg"><img src="./games/cloudpost/screenshots/03.jpg" alt="云轨快递 · 滑翔竞速实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-fight"></a>
## 战斗与成长

练习出招时机，也试试用阵容和装备改变打法。

<a id="eclipse-scar"></a>
### 蚀痕　·　擦身反击

[在 TapTap Play 游玩](https://play.taptap.com/g/dkctxq-eclipse-scar)　·　[`games/eclipse-scar/`](./games/eclipse-scar/)

贴着敌人的攻击掠过，收集三道影子，再松手让影子一起回爆。也可以只攒两道影子，等红印将熄时打出剑返，逐室夺回四枚印记。

<p>
<a href="https://play.taptap.com/g/dkctxq-eclipse-scar"><img src="./games/eclipse-scar/cover.webp" alt="蚀痕 封面，点击游玩" width="31%"></a>
<a href="./games/eclipse-scar/screenshots/01.jpg"><img src="./games/eclipse-scar/screenshots/01.jpg" alt="蚀痕 · 擦身反击实机截图 1" width="21%"></a>
<a href="./games/eclipse-scar/screenshots/02.jpg"><img src="./games/eclipse-scar/screenshots/02.jpg" alt="蚀痕 · 擦身反击实机截图 2" width="21%"></a>
<a href="./games/eclipse-scar/screenshots/03.jpg"><img src="./games/eclipse-scar/screenshots/03.jpg" alt="蚀痕 · 擦身反击实机截图 3" width="21%"></a>
</p>

<a id="tiny-smash-king"></a>
### 小小破坏王　·　冲刺破坏

[在 TapTap Play 游玩](https://play.taptap.com/p/s3r6fa-tiny-smash-king)　·　[`games/tiny-smash-king/`](./games/tiny-smash-king/)

披上红披风追着巴士跑，停步就会自动挥锤。蓄力冲过一整排障碍，把街道砸成彩虹糖，在相同破坏度下拼用时。

<p>
<a href="https://play.taptap.com/p/s3r6fa-tiny-smash-king"><img src="./games/tiny-smash-king/cover.webp" alt="小小破坏王 封面，点击游玩" width="31%"></a>
<a href="./games/tiny-smash-king/screenshots/01.jpg"><img src="./games/tiny-smash-king/screenshots/01.jpg" alt="小小破坏王 · 冲刺破坏实机截图 1" width="21%"></a>
<a href="./games/tiny-smash-king/screenshots/02.jpg"><img src="./games/tiny-smash-king/screenshots/02.jpg" alt="小小破坏王 · 冲刺破坏实机截图 2" width="21%"></a>
<a href="./games/tiny-smash-king/screenshots/03.jpg"><img src="./games/tiny-smash-king/screenshots/03.jpg" alt="小小破坏王 · 冲刺破坏实机截图 3" width="21%"></a>
</p>

<a id="jelly-war"></a>
### 蛋仔向前冲　·　合成布阵

[在 TapTap Play 游玩](https://play.taptap.com/g/6qu2qs-egg-squad-go)　·　[`games/jelly-war/`](./games/jelly-war/)

转动转盘招募蛋仔，把三只同名同星的伙伴合成一只高星伙伴。前排留给能扛的近战，后排留给施法者，再根据下一波对手换位。

<p>
<a href="https://play.taptap.com/g/6qu2qs-egg-squad-go"><img src="./games/jelly-war/cover.webp" alt="蛋仔向前冲 封面，点击游玩" width="31%"></a>
<a href="./games/jelly-war/screenshots/01.jpg"><img src="./games/jelly-war/screenshots/01.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 1" width="21%"></a>
<a href="./games/jelly-war/screenshots/02.jpg"><img src="./games/jelly-war/screenshots/02.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 2" width="21%"></a>
<a href="./games/jelly-war/screenshots/03.jpg"><img src="./games/jelly-war/screenshots/03.jpg" alt="蛋仔向前冲 · 合成布阵实机截图 3" width="21%"></a>
</p>

<a id="lu-bu-vs-the-three-heroes"></a>
### 吕布战三英　·　马上格斗

[在 TapTap Play 游玩](https://play.taptap.com/p/ypxjyr-lu-bu-vs-the-three-heroes)　·　[`games/lu-bu-vs-the-three-heroes/`](./games/lu-bu-vs-the-three-heroes/)

骑赤兔追击三英，按住出戟，从马背上扫过敌阵。看见金光再格挡反击，遇到怒喝就冲锋脱身，尽快击破三将。

<p>
<a href="https://play.taptap.com/p/ypxjyr-lu-bu-vs-the-three-heroes"><img src="./games/lu-bu-vs-the-three-heroes/cover.webp" alt="吕布战三英 封面，点击游玩" width="31%"></a>
<a href="./games/lu-bu-vs-the-three-heroes/screenshots/01.jpg"><img src="./games/lu-bu-vs-the-three-heroes/screenshots/01.jpg" alt="吕布战三英 · 马上格斗实机截图 1" width="21%"></a>
<a href="./games/lu-bu-vs-the-three-heroes/screenshots/02.jpg"><img src="./games/lu-bu-vs-the-three-heroes/screenshots/02.jpg" alt="吕布战三英 · 马上格斗实机截图 2" width="21%"></a>
<a href="./games/lu-bu-vs-the-three-heroes/screenshots/03.jpg"><img src="./games/lu-bu-vs-the-three-heroes/screenshots/03.jpg" alt="吕布战三英 · 马上格斗实机截图 3" width="21%"></a>
</p>

<a id="season-trace"></a>
### 四季狙击　·　观察狙击

[在 TapTap Play 游玩](https://play.taptap.com/g/wd4v57-four-seasons-sniper)　·　[`games/season-trace/`](./games/season-trace/)

在四季变换的度假村里找出伪装的目标。先对照悬赏单观察人群和接头动作，开镜微调，再决定何时扣下扳机。

<p>
<a href="https://play.taptap.com/g/wd4v57-four-seasons-sniper"><img src="./games/season-trace/cover.webp" alt="四季狙击 封面，点击游玩" width="31%"></a>
<a href="./games/season-trace/screenshots/01.jpg"><img src="./games/season-trace/screenshots/01.jpg" alt="四季狙击 · 观察狙击实机截图 1" width="21%"></a>
<a href="./games/season-trace/screenshots/02.jpg"><img src="./games/season-trace/screenshots/02.jpg" alt="四季狙击 · 观察狙击实机截图 2" width="21%"></a>
<a href="./games/season-trace/screenshots/03.jpg"><img src="./games/season-trace/screenshots/03.jpg" alt="四季狙击 · 观察狙击实机截图 3" width="21%"></a>
</p>

<a id="solo-hunt"></a>
### 我独自打怪　·　装备构筑

[在 TapTap Play 游玩](https://play.taptap.com/g/sxrhkr-solo-hunt)　·　[`games/solo-hunt/`](./games/solo-hunt/)

在怪群里跑出一条能串起三盏灯的路线，松手引发连爆。来不及串满时就收盾保命，穿过光门后再围绕七格装备搭配打法。

<p>
<a href="https://play.taptap.com/g/sxrhkr-solo-hunt"><img src="./games/solo-hunt/cover.webp" alt="我独自打怪 封面，点击游玩" width="31%"></a>
<a href="./games/solo-hunt/screenshots/01.jpg"><img src="./games/solo-hunt/screenshots/01.jpg" alt="我独自打怪 · 装备构筑实机截图 1" width="21%"></a>
<a href="./games/solo-hunt/screenshots/02.jpg"><img src="./games/solo-hunt/screenshots/02.jpg" alt="我独自打怪 · 装备构筑实机截图 2" width="21%"></a>
<a href="./games/solo-hunt/screenshots/03.jpg"><img src="./games/solo-hunt/screenshots/03.jpg" alt="我独自打怪 · 装备构筑实机截图 3" width="21%"></a>
</p>

<a id="return-to-galaxy"></a>
### 重返银河　·　平台探索

[在 TapTap Play 游玩](https://play.taptap.com/g/6efs6e-return-to-galaxy)　·　[`games/return-to-galaxy/`](./games/return-to-galaxy/)

在掌机画面里接管角色，边跳边射击。普通子弹打不动的障碍就换导弹，遇到狭窄通道则变成小球滚进去，探索十二个关卡。

<p>
<a href="https://play.taptap.com/g/6efs6e-return-to-galaxy"><img src="./games/return-to-galaxy/cover.webp" alt="重返银河 封面，点击游玩" width="31%"></a>
<a href="./games/return-to-galaxy/screenshots/01.jpg"><img src="./games/return-to-galaxy/screenshots/01.jpg" alt="重返银河 · 平台探索实机截图 1" width="21%"></a>
<a href="./games/return-to-galaxy/screenshots/02.jpg"><img src="./games/return-to-galaxy/screenshots/02.jpg" alt="重返银河 · 平台探索实机截图 2" width="21%"></a>
<a href="./games/return-to-galaxy/screenshots/03.jpg"><img src="./games/return-to-galaxy/screenshots/03.jpg" alt="重返银河 · 平台探索实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-sport"></a>
## 球场与竞技

观察对手和队友，把握传球、收线或追击的时机。

<a id="storybook-rumble"></a>
### 童话镇大乱斗　·　八人混战

[在 TapTap Play 游玩](https://play.taptap.com/g/cx46n8-storybook-rumble)　·　[`games/storybook-rumble/`](./games/storybook-rumble/)

和七名对手在童话街区抢糖晶。靠蓄力改变普攻的出手时机，拖动瞄准，留一次闪现躲过包围，争取成为最后站着的人。

<p>
<a href="https://play.taptap.com/g/cx46n8-storybook-rumble"><img src="./games/storybook-rumble/cover.jpg" alt="童话镇大乱斗 封面，点击游玩" width="31%"></a>
<a href="./games/storybook-rumble/screenshots/01.jpg"><img src="./games/storybook-rumble/screenshots/01.jpg" alt="童话镇大乱斗 · 八人混战实机截图 1" width="21%"></a>
<a href="./games/storybook-rumble/screenshots/02.jpg"><img src="./games/storybook-rumble/screenshots/02.jpg" alt="童话镇大乱斗 · 八人混战实机截图 2" width="21%"></a>
<a href="./games/storybook-rumble/screenshots/03.jpg"><img src="./games/storybook-rumble/screenshots/03.jpg" alt="童话镇大乱斗 · 八人混战实机截图 3" width="21%"></a>
</p>

<a id="summer-streetball"></a>
### 夏日街篮　·　三人篮球

[在 TapTap Play 游玩](https://play.taptap.com/g/3nqakb-summer-streetball)　·　[`games/summer-streetball/`](./games/summer-streetball/)

在海边打三对三。借队友掩护突破，滑动传球后直接接管接球队员。防守扑来时先假投，等空位出现再压准绿区出手。

<p>
<a href="https://play.taptap.com/g/3nqakb-summer-streetball"><img src="./games/summer-streetball/cover.webp" alt="夏日街篮 封面，点击游玩" width="31%"></a>
<a href="./games/summer-streetball/screenshots/01.jpg"><img src="./games/summer-streetball/screenshots/01.jpg" alt="夏日街篮 · 三人篮球实机截图 1" width="21%"></a>
<a href="./games/summer-streetball/screenshots/02.jpg"><img src="./games/summer-streetball/screenshots/02.jpg" alt="夏日街篮 · 三人篮球实机截图 2" width="21%"></a>
<a href="./games/summer-streetball/screenshots/03.jpg"><img src="./games/summer-streetball/screenshots/03.jpg" alt="夏日街篮 · 三人篮球实机截图 3" width="21%"></a>
</p>

<a id="cindy-fishing"></a>
### 猫爪有鱼　·　张力钓鱼

[在 TapTap Play 游玩](https://play.taptap.com/g/rnswzd-paw-fishing)　·　[`games/cindy-fishing/`](./games/cindy-fishing/)

看浮漂沉下去再按住收线，指针触到斜纹区就松手卸力。每条航线只有三竿机会，试着在五条航线上收齐六十种鱼。

<p>
<a href="https://play.taptap.com/g/rnswzd-paw-fishing"><img src="./games/cindy-fishing/cover.webp" alt="猫爪有鱼 封面，点击游玩" width="31%"></a>
<a href="./games/cindy-fishing/screenshots/01.jpg"><img src="./games/cindy-fishing/screenshots/01.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 1" width="21%"></a>
<a href="./games/cindy-fishing/screenshots/02.jpg"><img src="./games/cindy-fishing/screenshots/02.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 2" width="21%"></a>
<a href="./games/cindy-fishing/screenshots/03.jpg"><img src="./games/cindy-fishing/screenshots/03.jpg" alt="猫爪有鱼 · 张力钓鱼实机截图 3" width="21%"></a>
</p>

<a id="halo-herd"></a>
### 萌龙大作战　·　追逐吞食

[在 TapTap Play 游玩](https://play.taptap.com/g/v5fb2b-cute-dragon-battle)　·　[`games/halo-herd/`](./games/halo-herd/)

带幼龙吃果实长大，看准距离分裂扑食。冲刺会丢掉果实，分身也要等一段时间才能聚拢，五分钟结束时比的是总质量。

<p>
<a href="https://play.taptap.com/g/v5fb2b-cute-dragon-battle"><img src="./games/halo-herd/cover.webp" alt="萌龙大作战 封面，点击游玩" width="31%"></a>
<a href="./games/halo-herd/screenshots/01.jpg"><img src="./games/halo-herd/screenshots/01.jpg" alt="萌龙大作战 · 追逐吞食实机截图 1" width="21%"></a>
<a href="./games/halo-herd/screenshots/02.jpg"><img src="./games/halo-herd/screenshots/02.jpg" alt="萌龙大作战 · 追逐吞食实机截图 2" width="21%"></a>
<a href="./games/halo-herd/screenshots/03.jpg"><img src="./games/halo-herd/screenshots/03.jpg" alt="萌龙大作战 · 追逐吞食实机截图 3" width="21%"></a>
</p>

<a id="zero-toss"></a>
### 欢乐躲避球　·　团队躲避球

[在 TapTap Play 游玩](https://play.taptap.com/g/cg9mdg-happy-dodgeball)　·　[`games/zero-toss/`](./games/zero-toss/)

横划闪身躲球，空手轻点接杀，救回场外的队友。拿到球再选角度蓄力投出，或交给位置更好的同伴。三局两胜。

<p>
<a href="https://play.taptap.com/g/cg9mdg-happy-dodgeball"><img src="./games/zero-toss/cover.webp" alt="欢乐躲避球 封面，点击游玩" width="31%"></a>
<a href="./games/zero-toss/screenshots/01.jpg"><img src="./games/zero-toss/screenshots/01.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 1" width="21%"></a>
<a href="./games/zero-toss/screenshots/02.jpg"><img src="./games/zero-toss/screenshots/02.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 2" width="21%"></a>
<a href="./games/zero-toss/screenshots/03.jpg"><img src="./games/zero-toss/screenshots/03.jpg" alt="欢乐躲避球 · 团队躲避球实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-make"></a>
## 装配与模拟

拆开、装回、削去、洗净，观察每一步怎样改变眼前的物件。

<a id="gadget-slice"></a>
### 毁灭吧！电子君！　·　连斩拆解

[在 TapTap Play 游玩](https://play.taptap.com/g/2tyjh4-gadget-slice)　·　[`games/gadget-slice/`](./games/gadget-slice/)

划开空中飞起的电器，找到发亮的铜桥，换个方向再补一刀。尽量一划切开多台，同时给混进来的黑色炸弹留出空隙。

<p>
<a href="https://play.taptap.com/g/2tyjh4-gadget-slice"><img src="./games/gadget-slice/cover.webp" alt="毁灭吧！电子君！ 封面，点击游玩" width="31%"></a>
<a href="./games/gadget-slice/screenshots/01.jpg"><img src="./games/gadget-slice/screenshots/01.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 1" width="21%"></a>
<a href="./games/gadget-slice/screenshots/02.jpg"><img src="./games/gadget-slice/screenshots/02.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 2" width="21%"></a>
<a href="./games/gadget-slice/screenshots/03.jpg"><img src="./games/gadget-slice/screenshots/03.jpg" alt="毁灭吧！电子君！ · 连斩拆解实机截图 3" width="21%"></a>
</p>

<a id="rinse-it-clean"></a>
### 不冲干净不舒服　·　清洗模拟

[在 TapTap Play 游玩](https://play.taptap.com/p/mjty44-rinse-it-clean)　·　[`games/rinse-it-clean/`](./games/rinse-it-clean/)

给沾满泥的车喷上泡沫，再换水枪冲出藏在泥下的涂装。绕到车身另一侧、压低水枪，把轮拱和底边的残泥也洗掉。

<p>
<a href="https://play.taptap.com/p/mjty44-rinse-it-clean"><img src="./games/rinse-it-clean/cover.webp" alt="不冲干净不舒服 封面，点击游玩" width="31%"></a>
<a href="./games/rinse-it-clean/screenshots/01.jpg"><img src="./games/rinse-it-clean/screenshots/01.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 1" width="21%"></a>
<a href="./games/rinse-it-clean/screenshots/02.jpg"><img src="./games/rinse-it-clean/screenshots/02.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 2" width="21%"></a>
<a href="./games/rinse-it-clean/screenshots/03.jpg"><img src="./games/rinse-it-clean/screenshots/03.jpg" alt="不冲干净不舒服 · 清洗模拟实机截图 3" width="21%"></a>
</p>

<a id="firstorbit"></a>
### 321！点火！　·　火箭装配

[在 TapTap Play 游玩](https://play.taptap.com/g/a7v6km-321-liftoff)　·　[`games/firstorbit/`](./games/firstorbit/)

从零件架上挑选部件，旋转对齐并锁紧五处接口。点火后亲手把握级间分离的窗口，失败时保留装配，只换一个零件再试。

<p>
<a href="https://play.taptap.com/g/a7v6km-321-liftoff"><img src="./games/firstorbit/cover.webp" alt="321！点火！ 封面，点击游玩" width="31%"></a>
<a href="./games/firstorbit/screenshots/01.jpg"><img src="./games/firstorbit/screenshots/01.jpg" alt="321！点火！ · 火箭装配实机截图 1" width="21%"></a>
<a href="./games/firstorbit/screenshots/02.jpg"><img src="./games/firstorbit/screenshots/02.jpg" alt="321！点火！ · 火箭装配实机截图 2" width="21%"></a>
<a href="./games/firstorbit/screenshots/03.jpg"><img src="./games/firstorbit/screenshots/03.jpg" alt="321！点火！ · 火箭装配实机截图 3" width="21%"></a>
</p>

<a id="gadget-reborn"></a>
### 重生吧！电子君！　·　电器装配

[在 TapTap Play 游玩](https://play.taptap.com/g/9y388e-gadget-reborn)　·　[`games/gadget-reborn/`](./games/gadget-reborn/)

观察空壳里的槽位，从内部零件开始装，拧紧螺丝后再合上外壳。十三台小电器都能重新运转，装错再拆会多花步数。

<p>
<a href="https://play.taptap.com/g/9y388e-gadget-reborn"><img src="./games/gadget-reborn/cover.webp" alt="重生吧！电子君！ 封面，点击游玩" width="31%"></a>
<a href="./games/gadget-reborn/screenshots/01.jpg"><img src="./games/gadget-reborn/screenshots/01.jpg" alt="重生吧！电子君！ · 电器装配实机截图 1" width="21%"></a>
<a href="./games/gadget-reborn/screenshots/02.jpg"><img src="./games/gadget-reborn/screenshots/02.jpg" alt="重生吧！电子君！ · 电器装配实机截图 2" width="21%"></a>
<a href="./games/gadget-reborn/screenshots/03.jpg"><img src="./games/gadget-reborn/screenshots/03.jpg" alt="重生吧！电子君！ · 电器装配实机截图 3" width="21%"></a>
</p>

<a id="kilncurve"></a>
### 一刀成器　·　陶艺修坯

[在 TapTap Play 游玩](https://play.taptap.com/g/uyw9ey-gilded-clay)　·　[`games/kilncurve/`](./games/kilncurve/)

把刀贴上旋转的陶坯，沿着青线慢慢削出器形。贴合时刀痕变金，见红就抬刀。修满一圈，等它上釉烧成金彩瓷。

<p>
<a href="https://play.taptap.com/g/uyw9ey-gilded-clay"><img src="./games/kilncurve/cover.webp" alt="一刀成器 封面，点击游玩" width="31%"></a>
<a href="./games/kilncurve/screenshots/01.jpg"><img src="./games/kilncurve/screenshots/01.jpg" alt="一刀成器 · 陶艺修坯实机截图 1" width="21%"></a>
<a href="./games/kilncurve/screenshots/02.jpg"><img src="./games/kilncurve/screenshots/02.jpg" alt="一刀成器 · 陶艺修坯实机截图 2" width="21%"></a>
<a href="./games/kilncurve/screenshots/03.jpg"><img src="./games/kilncurve/screenshots/03.jpg" alt="一刀成器 · 陶艺修坯实机截图 3" width="21%"></a>
</p>

<a id="portersway"></a>
### 行李天平　·　杠杆平衡

[在 TapTap Play 游玩](https://play.taptap.com/g/74q8eu-luggage-balance)　·　[`games/portersway/`](./games/portersway/)

每装上一只行李箱，站台的重心都会变。观察金星预告，提前把金色支点挪过去。卸货时也别松手，连续稳住十八次才算过关。

<p>
<a href="https://play.taptap.com/g/74q8eu-luggage-balance"><img src="./games/portersway/cover.webp" alt="行李天平 封面，点击游玩" width="31%"></a>
<a href="./games/portersway/screenshots/01.jpg"><img src="./games/portersway/screenshots/01.jpg" alt="行李天平 · 杠杆平衡实机截图 1" width="21%"></a>
<a href="./games/portersway/screenshots/02.jpg"><img src="./games/portersway/screenshots/02.jpg" alt="行李天平 · 杠杆平衡实机截图 2" width="21%"></a>
<a href="./games/portersway/screenshots/03.jpg"><img src="./games/portersway/screenshots/03.jpg" alt="行李天平 · 杠杆平衡实机截图 3" width="21%"></a>
</p>

<a id="spaceport42"></a>
### 四十二号太空港　·　太空货运

[在 TapTap Play 游玩](https://play.taptap.com/g/jjbajj-spaceport-42)　·　[`games/spaceport42/`](./games/spaceport42/)

先把必运件和配重装上太空电梯，再顶着侧风上升。货台歪斜时挪动配重、制动减振，最后五秒稳住平台，按住接驳。

<p>
<a href="https://play.taptap.com/g/jjbajj-spaceport-42"><img src="./games/spaceport42/cover.webp" alt="四十二号太空港 封面，点击游玩" width="31%"></a>
<a href="./games/spaceport42/screenshots/01.jpg"><img src="./games/spaceport42/screenshots/01.jpg" alt="四十二号太空港 · 太空货运实机截图 1" width="21%"></a>
<a href="./games/spaceport42/screenshots/02.jpg"><img src="./games/spaceport42/screenshots/02.jpg" alt="四十二号太空港 · 太空货运实机截图 2" width="21%"></a>
<a href="./games/spaceport42/screenshots/03.jpg"><img src="./games/spaceport42/screenshots/03.jpg" alt="四十二号太空港 · 太空货运实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-puzzle"></a>
## 观察与推理

从终点倒推几步，找到同时满足所有条件的走法。

<a id="river-of-words"></a>
### 孺子可教　·　汉字解谜

[在 TapTap Play 游玩](https://play.taptap.com/p/4futnr-river-of-words)　·　[`games/river-of-words/`](./games/river-of-words/)

驾着小红船沿河求学。点亮字灯、旋转字印、把诗句连起来，红船就会向前走。跟着金鲤绕个弯，还能到岸边读一则故事。

<p>
<a href="https://play.taptap.com/p/4futnr-river-of-words"><img src="./games/river-of-words/cover.webp" alt="孺子可教 封面，点击游玩" width="31%"></a>
<a href="./games/river-of-words/screenshots/01.jpg"><img src="./games/river-of-words/screenshots/01.jpg" alt="孺子可教 · 汉字解谜实机截图 1" width="21%"></a>
<a href="./games/river-of-words/screenshots/02.jpg"><img src="./games/river-of-words/screenshots/02.jpg" alt="孺子可教 · 汉字解谜实机截图 2" width="21%"></a>
<a href="./games/river-of-words/screenshots/03.jpg"><img src="./games/river-of-words/screenshots/03.jpg" alt="孺子可教 · 汉字解谜实机截图 3" width="21%"></a>
</p>

<a id="amberpass"></a>
### 琥珀关　·　观察辨错

[在 TapTap Play 游玩](https://play.taptap.com/g/vwxr5x-amber-gate)　·　[`games/amberpass/`](./games/amberpass/)

为宝石甲虫验票。对照票根核对触角、胸针和左右翼斑点，向右放行、向左退回。越接近下班，留给每张票的时间越短。

<p>
<a href="https://play.taptap.com/g/vwxr5x-amber-gate"><img src="./games/amberpass/cover.webp" alt="琥珀关 封面，点击游玩" width="31%"></a>
<a href="./games/amberpass/screenshots/01.jpg"><img src="./games/amberpass/screenshots/01.jpg" alt="琥珀关 · 观察辨错实机截图 1" width="21%"></a>
<a href="./games/amberpass/screenshots/02.jpg"><img src="./games/amberpass/screenshots/02.jpg" alt="琥珀关 · 观察辨错实机截图 2" width="21%"></a>
<a href="./games/amberpass/screenshots/03.jpg"><img src="./games/amberpass/screenshots/03.jpg" alt="琥珀关 · 观察辨错实机截图 3" width="21%"></a>
</p>

<a id="frostpair"></a>
### 雪狐双径　·　双角色推演

[在 TapTap Play 游玩](https://play.taptap.com/g/jvce3x-frost-pair)　·　[`games/frostpair/`](./games/frostpair/)

两只雪狐上下同行，左右却朝相反方向跑。借一棵松树挡住其中一只，让它们错开一步，躲开裂冰，同时踩亮两座灯台。

<p>
<a href="https://play.taptap.com/g/jvce3x-frost-pair"><img src="./games/frostpair/cover.webp" alt="雪狐双径 封面，点击游玩" width="31%"></a>
<a href="./games/frostpair/screenshots/01.jpg"><img src="./games/frostpair/screenshots/01.jpg" alt="雪狐双径 · 双角色推演实机截图 1" width="21%"></a>
<a href="./games/frostpair/screenshots/02.jpg"><img src="./games/frostpair/screenshots/02.jpg" alt="雪狐双径 · 双角色推演实机截图 2" width="21%"></a>
<a href="./games/frostpair/screenshots/03.jpg"><img src="./games/frostpair/screenshots/03.jpg" alt="雪狐双径 · 双角色推演实机截图 3" width="21%"></a>
</p>

<a id="giltspur"></a>
### 金脉小火车　·　一笔铺轨

[在 TapTap Play 游玩](https://play.taptap.com/g/3kpsrv-gold-vein-train)　·　[`games/giltspur/`](./games/giltspur/)

逐格连接矿柱，让火车采完金矿再驶进旗门。每格只能经过一次，走进死路就倒回前一个岔口，想想哪一块得留到最后。

<p>
<a href="https://play.taptap.com/g/3kpsrv-gold-vein-train"><img src="./games/giltspur/cover.webp" alt="金脉小火车 封面，点击游玩" width="31%"></a>
<a href="./games/giltspur/screenshots/01.jpg"><img src="./games/giltspur/screenshots/01.jpg" alt="金脉小火车 · 一笔铺轨实机截图 1" width="21%"></a>
<a href="./games/giltspur/screenshots/02.jpg"><img src="./games/giltspur/screenshots/02.jpg" alt="金脉小火车 · 一笔铺轨实机截图 2" width="21%"></a>
<a href="./games/giltspur/screenshots/03.jpg"><img src="./games/giltspur/screenshots/03.jpg" alt="金脉小火车 · 一笔铺轨实机截图 3" width="21%"></a>
</p>

<a id="mistpaw"></a>
### 雾桥爪印　·　路径记忆

[在 TapTap Play 游玩](https://play.taptap.com/g/d8zd5v-mistpaw)　·　[`games/mistpaw/`](./games/mistpaw/)

起跳前记住云桥上的金色爪印。爪印一消失，就得凭记忆在每排三个落点中选一个。两次摇铃能照亮前路，留到雾最浓时再用。

<p>
<a href="https://play.taptap.com/g/d8zd5v-mistpaw"><img src="./games/mistpaw/cover.webp" alt="雾桥爪印 封面，点击游玩" width="31%"></a>
<a href="./games/mistpaw/screenshots/01.jpg"><img src="./games/mistpaw/screenshots/01.jpg" alt="雾桥爪印 · 路径记忆实机截图 1" width="21%"></a>
<a href="./games/mistpaw/screenshots/02.jpg"><img src="./games/mistpaw/screenshots/02.jpg" alt="雾桥爪印 · 路径记忆实机截图 2" width="21%"></a>
<a href="./games/mistpaw/screenshots/03.jpg"><img src="./games/mistpaw/screenshots/03.jpg" alt="雾桥爪印 · 路径记忆实机截图 3" width="21%"></a>
</p>

<a id="prismrelay"></a>
### 棱光接力　·　光路交换

[在 TapTap Play 游玩](https://play.taptap.com/g/ga5yg7-prism-relay)　·　[`games/prismrelay/`](./games/prismrelay/)

拨动相邻两束光之间的闸门，让光束交换路线，再穿过棱镜。把每束光送进形状相同的终端，试着少拨一次就点亮整排插槽。

<p>
<a href="https://play.taptap.com/g/ga5yg7-prism-relay"><img src="./games/prismrelay/cover.webp" alt="棱光接力 封面，点击游玩" width="31%"></a>
<a href="./games/prismrelay/screenshots/01.jpg"><img src="./games/prismrelay/screenshots/01.jpg" alt="棱光接力 · 光路交换实机截图 1" width="21%"></a>
<a href="./games/prismrelay/screenshots/02.jpg"><img src="./games/prismrelay/screenshots/02.jpg" alt="棱光接力 · 光路交换实机截图 2" width="21%"></a>
<a href="./games/prismrelay/screenshots/03.jpg"><img src="./games/prismrelay/screenshots/03.jpg" alt="棱光接力 · 光路交换实机截图 3" width="21%"></a>
</p>

<a id="prismrook"></a>
### 星匣对影　·　空间投影

[在 TapTap Play 游玩](https://play.taptap.com/g/mggf7p-star-vault)　·　[`games/prismrook/`](./games/prismrook/)

每次把悬空的红宝石星簇转动九十度。长按看清前后层，利用重叠的星只占一孔的规则，填满青色孔位又不留下多余的星。

<p>
<a href="https://play.taptap.com/g/mggf7p-star-vault"><img src="./games/prismrook/cover.webp" alt="星匣对影 封面，点击游玩" width="31%"></a>
<a href="./games/prismrook/screenshots/01.jpg"><img src="./games/prismrook/screenshots/01.jpg" alt="星匣对影 · 空间投影实机截图 1" width="21%"></a>
<a href="./games/prismrook/screenshots/02.jpg"><img src="./games/prismrook/screenshots/02.jpg" alt="星匣对影 · 空间投影实机截图 2" width="21%"></a>
<a href="./games/prismrook/screenshots/03.jpg"><img src="./games/prismrook/screenshots/03.jpg" alt="星匣对影 · 空间投影实机截图 3" width="21%"></a>
</p>

<a id="wirechime"></a>
### 雨巷弦灯　·　重力布线

[在 TapTap Play 游玩](https://play.taptap.com/g/vk9sgm-rainlight)　·　[`games/wirechime/`](./games/wirechime/)

把轻重不同的小鸟挪到电线的空位上。脚下圆点越多，电线就被压得越低。调好相邻两段的高度，让所有灯同时落进星环。

<p>
<a href="https://play.taptap.com/g/vk9sgm-rainlight"><img src="./games/wirechime/cover.webp" alt="雨巷弦灯 封面，点击游玩" width="31%"></a>
<a href="./games/wirechime/screenshots/01.jpg"><img src="./games/wirechime/screenshots/01.jpg" alt="雨巷弦灯 · 重力布线实机截图 1" width="21%"></a>
<a href="./games/wirechime/screenshots/02.jpg"><img src="./games/wirechime/screenshots/02.jpg" alt="雨巷弦灯 · 重力布线实机截图 2" width="21%"></a>
<a href="./games/wirechime/screenshots/03.jpg"><img src="./games/wirechime/screenshots/03.jpg" alt="雨巷弦灯 · 重力布线实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-timing"></a>
## 节奏与反应

一次按下或松手，就能改变下一秒的结果。

<a id="cape-express"></a>
### 海上列车　·　道岔节奏

[在 TapTap Play 游玩](https://play.taptap.com/g/rcemgg-sea-train)　·　[`games/cape-express/`](./games/cape-express/)

列车沿海桥绕过环礁，预告铃会提示下一道岔口的方向。等车头驶入绿色轨段再滑动，熟悉路线后还得适应每圈变化的节奏。

<p>
<a href="https://play.taptap.com/g/rcemgg-sea-train"><img src="./games/cape-express/cover.webp" alt="海上列车 封面，点击游玩" width="31%"></a>
<a href="./games/cape-express/screenshots/01.jpg"><img src="./games/cape-express/screenshots/01.jpg" alt="海上列车 · 道岔节奏实机截图 1" width="21%"></a>
<a href="./games/cape-express/screenshots/02.jpg"><img src="./games/cape-express/screenshots/02.jpg" alt="海上列车 · 道岔节奏实机截图 2" width="21%"></a>
<a href="./games/cape-express/screenshots/03.jpg"><img src="./games/cape-express/screenshots/03.jpg" alt="海上列车 · 道岔节奏实机截图 3" width="21%"></a>
</p>

<a id="clockwing"></a>
### 齿轮飞渡　·　齿轮跳跃

[在 TapTap Play 游玩](https://play.taptap.com/g/5m6s2h-clockwing)　·　[`games/clockwing/`](./games/clockwing/)

萤火虫搭着相互咬合的齿轮向上飞。进入青色弧段就可以起跳，压准金线能得双分。错过机会时，耐心等下一圈比抢跳更稳。

<p>
<a href="https://play.taptap.com/g/5m6s2h-clockwing"><img src="./games/clockwing/cover.webp" alt="齿轮飞渡 封面，点击游玩" width="31%"></a>
<a href="./games/clockwing/screenshots/01.jpg"><img src="./games/clockwing/screenshots/01.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 1" width="21%"></a>
<a href="./games/clockwing/screenshots/02.jpg"><img src="./games/clockwing/screenshots/02.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 2" width="21%"></a>
<a href="./games/clockwing/screenshots/03.jpg"><img src="./games/clockwing/screenshots/03.jpg" alt="齿轮飞渡 · 齿轮跳跃实机截图 3" width="21%"></a>
</p>

<a id="lunabell"></a>
### 月港缓降　·　反推着陆

[在 TapTap Play 游玩](https://play.taptap.com/g/46679k-lunar-paws)　·　[`games/lunabell/`](./games/lunabell/)

按住反推给下落的猫舱减速，松手让它继续下降。月台一直在移动，既要把双脚送进台面，又要为最后一次点火留下燃料。

<p>
<a href="https://play.taptap.com/g/46679k-lunar-paws"><img src="./games/lunabell/cover.webp" alt="月港缓降 封面，点击游玩" width="31%"></a>
<a href="./games/lunabell/screenshots/01.jpg"><img src="./games/lunabell/screenshots/01.jpg" alt="月港缓降 · 反推着陆实机截图 1" width="21%"></a>
<a href="./games/lunabell/screenshots/02.jpg"><img src="./games/lunabell/screenshots/02.jpg" alt="月港缓降 · 反推着陆实机截图 2" width="21%"></a>
<a href="./games/lunabell/screenshots/03.jpg"><img src="./games/lunabell/screenshots/03.jpg" alt="月港缓降 · 反推着陆实机截图 3" width="21%"></a>
</p>

<a id="onecoinstreet"></a>
### 心动时刻　·　弹射连击

[在 TapTap Play 游玩](https://play.taptap.com/g/4b6gqn-heart-beat)　·　[`games/onecoinstreet/`](./games/onecoinstreet/)

把笑脸币弹向街边招牌，瞄准变金的白圈，为下一跳选一台机台。集满爱心就得做决定，立刻收分，还是多撑两拍争取翻倍？

<p>
<a href="https://play.taptap.com/g/4b6gqn-heart-beat"><img src="./games/onecoinstreet/cover.webp" alt="心动时刻 封面，点击游玩" width="31%"></a>
<a href="./games/onecoinstreet/screenshots/01.jpg"><img src="./games/onecoinstreet/screenshots/01.jpg" alt="心动时刻 · 弹射连击实机截图 1" width="21%"></a>
<a href="./games/onecoinstreet/screenshots/02.jpg"><img src="./games/onecoinstreet/screenshots/02.jpg" alt="心动时刻 · 弹射连击实机截图 2" width="21%"></a>
<a href="./games/onecoinstreet/screenshots/03.jpg"><img src="./games/onecoinstreet/screenshots/03.jpg" alt="心动时刻 · 弹射连击实机截图 3" width="21%"></a>
</p>

<a id="pearlpuff"></a>
### 河豚喷泉　·　水流接力

[在 TapTap Play 游玩](https://play.taptap.com/g/6xvh2t-pearl-puff)　·　[`games/pearlpuff/`](./games/pearlpuff/)

轻点三列喷泉，把河豚托向下一颗珍珠。贴近刺礁再起跳能拿更多分，越往后下沉越快，最后四颗珍珠还会游动。

<p>
<a href="https://play.taptap.com/g/6xvh2t-pearl-puff"><img src="./games/pearlpuff/cover.webp" alt="河豚喷泉 封面，点击游玩" width="23%"></a>
<a href="./games/pearlpuff/screenshots/01.jpg"><img src="./games/pearlpuff/screenshots/01.jpg" alt="河豚喷泉 · 水流接力实机截图 1" width="22%"></a>
<a href="./games/pearlpuff/screenshots/02.jpg"><img src="./games/pearlpuff/screenshots/02.jpg" alt="河豚喷泉 · 水流接力实机截图 2" width="22%"></a>
<a href="./games/pearlpuff/screenshots/03.jpg"><img src="./games/pearlpuff/screenshots/03.jpg" alt="河豚喷泉 · 水流接力实机截图 3" width="22%"></a>
</p>

<a id="tideclaw"></a>
### 双钳守潮　·　双钳接物

[在 TapTap Play 游玩](https://play.taptap.com/g/6htp27-tideclaw)　·　[`games/tideclaw/`](./games/tideclaw/)

左右挪动小螃蟹，让任意一只钳子接住金海星。紫海胆也在往下漂，得把它从两钳中间的空当放过去，连续守住十六波潮水。

<p>
<a href="https://play.taptap.com/g/6htp27-tideclaw"><img src="./games/tideclaw/cover.webp" alt="双钳守潮 封面，点击游玩" width="31%"></a>
<a href="./games/tideclaw/screenshots/01.jpg"><img src="./games/tideclaw/screenshots/01.jpg" alt="双钳守潮 · 双钳接物实机截图 1" width="21%"></a>
<a href="./games/tideclaw/screenshots/02.jpg"><img src="./games/tideclaw/screenshots/02.jpg" alt="双钳守潮 · 双钳接物实机截图 2" width="21%"></a>
<a href="./games/tideclaw/screenshots/03.jpg"><img src="./games/tideclaw/screenshots/03.jpg" alt="双钳守潮 · 双钳接物实机截图 3" width="21%"></a>
</p>

<a id="cindy-beat-shift"></a>
### Cindy 的夏天　·　四轨音游

[在 TapTap Play 游玩](https://play.taptap.com/g/w9s422-cindy-s-summer)　·　[`games/cindy-beat-shift/`](./games/cindy-beat-shift/)

看准音符底边碰到判定线的瞬间敲下对应一列。遇到双箭头就同时按下，长条要按到尾，命中星标还能抓拍一张造型照。

<p>
<a href="https://play.taptap.com/g/w9s422-cindy-s-summer"><img src="./games/cindy-beat-shift/cover.webp" alt="Cindy 的夏天 封面，点击游玩" width="31%"></a>
<a href="./games/cindy-beat-shift/screenshots/01.jpg"><img src="./games/cindy-beat-shift/screenshots/01.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 1" width="21%"></a>
<a href="./games/cindy-beat-shift/screenshots/02.jpg"><img src="./games/cindy-beat-shift/screenshots/02.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 2" width="21%"></a>
<a href="./games/cindy-beat-shift/screenshots/03.jpg"><img src="./games/cindy-beat-shift/screenshots/03.jpg" alt="Cindy 的夏天 · 四轨音游实机截图 3" width="21%"></a>
</p>

<a id="pelican-pedal"></a>
### 飞骑鹈鹕　·　单键飞行

[在 TapTap Play 游玩](https://play.taptap.com/g/9j28jd-flying-pelican)　·　[`games/pelican-pedal/`](./games/pelican-pedal/)

鹈鹕每得到一次点按就扇一次翅膀，松手后自然回落。用两次点按之间的间隔控制飞行弧线，从海港障碍间穿过。

<p>
<a href="https://play.taptap.com/g/9j28jd-flying-pelican"><img src="./games/pelican-pedal/cover.webp" alt="飞骑鹈鹕 封面，点击游玩" width="31%"></a>
<a href="./games/pelican-pedal/screenshots/01.jpg"><img src="./games/pelican-pedal/screenshots/01.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 1" width="21%"></a>
<a href="./games/pelican-pedal/screenshots/02.jpg"><img src="./games/pelican-pedal/screenshots/02.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 2" width="21%"></a>
<a href="./games/pelican-pedal/screenshots/03.jpg"><img src="./games/pelican-pedal/screenshots/03.jpg" alt="飞骑鹈鹕 · 单键飞行实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="cat-story"></a>
## 故事与远行

读懂沿途的提示，用下一步操作推进故事。

<a id="coco-forest-adventure"></a>
### 可可的森林冒险　·　营火生存

[在 TapTap Play 游玩](https://play.taptap.com/p/pt7hpa-coco-s-forest-adventure)　·　[`games/coco-forest-adventure/`](./games/coco-forest-adventure/)

带着背灯犬松子走进永夜森林。给营火添柴，趁着火光还在，用伞挡开捣乱鬼，去敲响四季钟，循着一封封来信寻找爸爸。

<p>
<a href="https://play.taptap.com/p/pt7hpa-coco-s-forest-adventure"><img src="./games/coco-forest-adventure/cover.webp" alt="可可的森林冒险 封面，点击游玩" width="31%"></a>
<a href="./games/coco-forest-adventure/screenshots/01.jpg"><img src="./games/coco-forest-adventure/screenshots/01.jpg" alt="可可的森林冒险 · 营火生存实机截图 1" width="21%"></a>
<a href="./games/coco-forest-adventure/screenshots/02.jpg"><img src="./games/coco-forest-adventure/screenshots/02.jpg" alt="可可的森林冒险 · 营火生存实机截图 2" width="21%"></a>
<a href="./games/coco-forest-adventure/screenshots/03.jpg"><img src="./games/coco-forest-adventure/screenshots/03.jpg" alt="可可的森林冒险 · 营火生存实机截图 3" width="21%"></a>
</p>

<a id="empty-cab"></a>
### 空车　·　悬疑驾驶

[在 TapTap Play 游玩](https://play.taptap.com/g/2w4pag-empty-cab)　·　[`games/empty-cab/`](./games/empty-cab/)

女儿说陆峥来接她了，后视镜里却坐着陆峥。雨夜出车，留意乘客、在岔路选道，最后决定签下哪份证词。想改口，可以从小票回到当时的路口。

<p>
<a href="https://play.taptap.com/g/2w4pag-empty-cab"><img src="./games/empty-cab/cover.webp" alt="空车 封面，点击游玩" width="31%"></a>
<a href="./games/empty-cab/screenshots/01.jpg"><img src="./games/empty-cab/screenshots/01.jpg" alt="空车 · 悬疑驾驶实机截图 1" width="21%"></a>
<a href="./games/empty-cab/screenshots/02.jpg"><img src="./games/empty-cab/screenshots/02.jpg" alt="空车 · 悬疑驾驶实机截图 2" width="21%"></a>
<a href="./games/empty-cab/screenshots/03.jpg"><img src="./games/empty-cab/screenshots/03.jpg" alt="空车 · 悬疑驾驶实机截图 3" width="21%"></a>
</p>

<a id="peters-parallel-worlds"></a>
### Peter的平行宇宙　·　互动叙事

[在 TapTap Play 游玩](https://play.taptap.com/p/xyrs49-peter-s-parallel-worlds)　·　[`games/peters-parallel-worlds/`](./games/peters-parallel-worlds/)

将一张停住时间的车票拖进日蚀，穿过百年车站，跟着鱼群潜入海里。一路拨动星仪，在双环重合的那一瞬松手回家。

<p>
<a href="https://play.taptap.com/p/xyrs49-peter-s-parallel-worlds"><img src="./games/peters-parallel-worlds/cover.webp" alt="Peter的平行宇宙 封面，点击游玩" width="31%"></a>
<a href="./games/peters-parallel-worlds/screenshots/01.jpg"><img src="./games/peters-parallel-worlds/screenshots/01.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 1" width="21%"></a>
<a href="./games/peters-parallel-worlds/screenshots/02.jpg"><img src="./games/peters-parallel-worlds/screenshots/02.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 2" width="21%"></a>
<a href="./games/peters-parallel-worlds/screenshots/03.jpg"><img src="./games/peters-parallel-worlds/screenshots/03.jpg" alt="Peter的平行宇宙 · 互动叙事实机截图 3" width="21%"></a>
</p>

<a id="farming-potatoes-on-mars"></a>
### 我在火星种土豆　·　火星求生

[在 TapTap Play 游玩](https://play.taptap.com/p/w5fgtp-farming-potatoes-on-mars)　·　[`games/farming-potatoes-on-mars/`](./games/farming-potatoes-on-mars/)

撤离船带走了土豆，却把你留在火星。开六轮车找零件、回收废水、修好电台，赶在第六天前联络队友，争取三票让飞船返航。

<p>
<a href="https://play.taptap.com/p/w5fgtp-farming-potatoes-on-mars"><img src="./games/farming-potatoes-on-mars/cover.webp" alt="我在火星种土豆 封面，点击游玩" width="31%"></a>
<a href="./games/farming-potatoes-on-mars/screenshots/01.jpg"><img src="./games/farming-potatoes-on-mars/screenshots/01.jpg" alt="我在火星种土豆 · 火星求生实机截图 1" width="21%"></a>
<a href="./games/farming-potatoes-on-mars/screenshots/02.jpg"><img src="./games/farming-potatoes-on-mars/screenshots/02.jpg" alt="我在火星种土豆 · 火星求生实机截图 2" width="21%"></a>
<a href="./games/farming-potatoes-on-mars/screenshots/03.jpg"><img src="./games/farming-potatoes-on-mars/screenshots/03.jpg" alt="我在火星种土豆 · 火星求生实机截图 3" width="21%"></a>
</p>

<a id="night-taxi"></a>
### 我在夜里开滴滴　·　夜班悬疑

[在 TapTap Play 游玩](https://play.taptap.com/g/ezay94-night-taxi)　·　[`games/night-taxi/`](./games/night-taxi/)

沿着一条山路接下十笔夜班订单。对照小票听清乘客的要求，不时看一眼后视镜，在该停车的地方把车停稳。

<p>
<a href="https://play.taptap.com/g/ezay94-night-taxi"><img src="./games/night-taxi/cover.webp" alt="我在夜里开滴滴 封面，点击游玩" width="31%"></a>
<a href="./games/night-taxi/screenshots/01.jpg"><img src="./games/night-taxi/screenshots/01.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 1" width="21%"></a>
<a href="./games/night-taxi/screenshots/02.jpg"><img src="./games/night-taxi/screenshots/02.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 2" width="21%"></a>
<a href="./games/night-taxi/screenshots/03.jpg"><img src="./games/night-taxi/screenshots/03.jpg" alt="我在夜里开滴滴 · 夜班悬疑实机截图 3" width="21%"></a>
</p>

<a id="night-taxi-2"></a>
### 我在夜里开滴滴 2　·　公路怪谈

[在 TapTap Play 游玩](https://play.taptap.com/g/cdjswb-night-taxi-2)　·　[`games/night-taxi-2/`](./games/night-taxi-2/)

后排已经空了，副驾却响了一声。穿过迎面车流，在路边系着白巾的椅子前慢下来换物，设法把第九位乘客送去吃席。

<p>
<a href="https://play.taptap.com/g/cdjswb-night-taxi-2"><img src="./games/night-taxi-2/cover.webp" alt="我在夜里开滴滴 2 封面，点击游玩" width="31%"></a>
<a href="./games/night-taxi-2/screenshots/01.jpg"><img src="./games/night-taxi-2/screenshots/01.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 1" width="21%"></a>
<a href="./games/night-taxi-2/screenshots/02.jpg"><img src="./games/night-taxi-2/screenshots/02.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 2" width="21%"></a>
<a href="./games/night-taxi-2/screenshots/03.jpg"><img src="./games/night-taxi-2/screenshots/03.jpg" alt="我在夜里开滴滴 2 · 公路怪谈实机截图 3" width="21%"></a>
</p>

[返回玩法目录](#library)

<a id="credits"></a>
## 素材与依赖

截图来自本地浏览器实际运行时的画面，使用触屏模拟操作。各游戏目录保留了随项目提供的第三方许可及素材署名。代码、字体、模型、音乐、音效和图片的授权范围可能不同，复用或再发布时请分别核对。
