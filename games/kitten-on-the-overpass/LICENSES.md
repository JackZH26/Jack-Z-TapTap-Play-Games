# 小奶猫下高架 · 素材与许可

## 立体模型

下列原作以 [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) 署名许可提供，经 [Objaverse](https://huggingface.co/datasets/allenai/objaverse) 获取。每一行的链接均指向作者对应的 Sketchfab 作品。作者未为本游戏背书。原作署名也可在游戏内「图鉴」底部的「制作与素材署名」展开查看。保留原作者、原作链接、许可和改动说明。[模型署名表](assets/credits.json) 列出了模型名称、原作者和作品链接。

| 资源 | 作品 | 创作者 |
| --- | --- | --- |
| `kitten.k3` | [Kitten](https://sketchfab.com/models/4ae3704cd65b423ab994545988d4db1a) | FainoDS |
| `cab.k3` | [Volkswagen Passat](https://sketchfab.com/models/480c0793f02b43d78b0d0c4a0eb6acb6) | I3D |
| `saloon.k3` | [Chevrolet Impala 2009 Sedan (Old)](https://sketchfab.com/models/35a1d4c543174abab8ae05a49612bdd3) | MAC ULT ARTS |
| `coupe.k3` | [Porsche 911 C4S 2020 Aerokit](https://sketchfab.com/models/ee69c474a1cc4085944cde4cb7ae87db) | JK3Dstudios |
| `ev.k3` | [Tesla M3 model](https://sketchfab.com/models/3a602469d7874d1397efa67182198705) | wintrez |
| `suv.k3` | [Range Rover Evoque](https://sketchfab.com/models/e0bb09118ab84fe0a0530bd0df2fd74a) | minghauLoh |
| `hatch.k3` | [Golf R32](https://sketchfab.com/models/8171332b39be45e896a7fdf3c3e66354) | Nick Broad |
| `mpv.k3` | [Skoda Octavia RS](https://sketchfab.com/models/852ea89f86e647998b11b7eb9cac6f8a) | vershinin.nvkz |
| `van.k3` | [Mercedes-Benz Sprinter](https://sketchfab.com/models/152f62800be34652af0545487129ca2e) | Savelliy 07 |
| `bus.k3` | [indonesian bus Ecoline](https://sketchfab.com/models/fda12812ab1147b79c1a6c7aa3adc5f8) | agungkuncoro13021986 |
| `tractor.k3` | [Scania truck](https://sketchfab.com/models/59889032d0ad457c81d7e058c79eedf8) | PAndras |

针对实时渲染转换坐标系，简化网格、重新分配材质、量化顶点并压缩。小猫沿用幼猫基础网格，重做体态参数、毛发、花纹、眼部着色、步态与尾巴动作。车辆拆分轮组、调整轮胎接地，重新制作车漆、灯光、牌照、货厢与挂车。出租车和载重车是游戏内改装组合。原作中的品牌名仅用于署名。没有引用其他游戏的客户端、地图、标识、录音或模型。


## 光照与材质

[Poly Haven](https://polyhaven.com/license) 以下资产为 CC0，用于湿柏油、混凝土表面和环境光。已裁选、缩小、压缩或合入实时材质。

- [Asphalt 01](https://polyhaven.com/a/asphalt_01) 的颜色与法线
- [Aerial Asphalt 01](https://polyhaven.com/a/aerial_asphalt_01)
- [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02)
- [Aarfontein Dusk](https://polyhaven.com/a/aarfontein_dusk)

本作定制素材包括两款无字封面、猫咪花色与面部纹理、上海天际线、楼窗图集、路障、胎壁和羽毛纹理，使用 Cindy Art 辅助生成。立交、建筑体块、指路牌、路灯、车流、光晕、路面倒影、飞溅水雾和升空特效由本作实时绘制。救援镜头复用署名列表中的小猫与 SUV，雨衣、手套、手臂动作、可动车门、车内软垫和玻璃均由本作为实时画面编写。独立字标使用字体子集在 `art/cover.html` 绘制，原始构图及母版保存在 `art/`。上海地标位置为游戏视角做过调整。

## 声音、字体与代码

- `car.mp3`、`truck.mp3`、`meow.mp3` 为本作通过 Sound 生成的音效。其他脚步、水声、风声及反馈音由 Web Audio 实时处理或合成。无歌曲、视频原声和外部音乐。
- Noto Sans SC 字体子集使用 SIL Open Font License 1.1。见 [OFL](assets/OFL.txt)。
- Three.js 使用 MIT 许可，见 [Three.js 许可](assets/three-LICENSE.txt)。随 Three.js 使用的 fflate 见 [fflate 许可](assets/fflate-LICENSE.txt)。三份声明同时保留在独立 HTML 的 `thirdParty` 节点中。esbuild 仅用于开发构建。