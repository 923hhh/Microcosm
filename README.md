<div align="center">

# Microcosm · 微界四部曲

**一方置身书桌之上的交互式 3D 微缩玻璃生态箱 · 山谷 · 海洋 · 沙漠 · 银河 · 观昼夜流转，赏四季与星海更迭**

[![Online Demo](https://img.shields.io/badge/Online%20Demo-GitHub%20Pages-2ea44f?style=flat-square&logo=github)](https://923hhh.github.io/Microcosm/)
[![Three.js](https://img.shields.io/badge/Three.js-%5E0.170-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-%5E6.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![WebGL](https://img.shields.io/badge/WebGL-Shaders%20%26%20PBR-1f6feb?style=flat-square)](https://www.khronos.org/webgl/)
[![Assets](https://img.shields.io/badge/Assets-Poly%20Haven%20CC0-d97706?style=flat-square)](https://polyhaven.com/)

**[山谷生态箱](https://923hhh.github.io/Microcosm/#valley)** · **[珊瑚礁海缸](https://923hhh.github.io/Microcosm/#ocean)** · **[红岩绿洲沙漠](https://923hhh.github.io/Microcosm/#desert)** · **[银河星盒](https://923hhh.github.io/Microcosm/#galaxy)** · **[交互指南](#交互探索指南)** · **[本地运行](#本地运行)**

<br />

<img src="./docs/preview.png" alt="Microcosm · 微界 3D 玻璃生态箱预览" width="100%" />

</div>

---

## 画面与生态特性

**Microcosm（微界）** 采用「共享展厅外壳 + 懒加载世界插件」架构，在黄铜镶边超白玻璃箱内呈现 **山谷 · 海洋 · 沙漠 · 银河** 四套独立世界（支持顶部胶囊一键切换及 `#valley` / `#ocean` / `#desert` / `#galaxy` 链接直达，且每个世界均拥有专属无雾天象）：

| 世界 / 模块 | 核心表现 | 对应源码 |
| --- | --- | --- |
| **山谷生态箱 (`#valley`)** | 立体弧面瀑布与微虹、湖泊实时折射/反射、四季樱花/红枫/果树（冬日自然落果积雪）、林间暖灯木屋与划桨小船、锦鲤/飞鸟/萤火虫/蝴蝶/青蛙/麋鹿；专属天气：`晴朗 / 细雨(飘雪) / 雷雨(暴雪) / 太阳雨` | [`src/worlds/valleyWorld.js`](./src/worlds/valleyWorld.js) · [`src/scene/`](./src/scene/) |
| **珊瑚礁海缸 (`#ocean`)** | 80% 满缸蔚蓝水体与玻璃剖面水柱、实时海底焦散光网与水下丁达尔光柱、珊瑚拱门/鹿角珊瑚/海葵/巨砗磲/摇曳海带林、沉船船锚提灯与金光宝箱、小丑鱼/蓝黄倒吊鱼群/海龟/蝠鲼/脉冲水母/拟态吐墨小章鱼/海马/海星/礁蟹；专属天气：`澄澈晴海 / 海面阵雨 / 热带风暴 / 荧光海潮` | [`src/worlds/oceanWorld.js`](./src/worlds/oceanWorld.js) |
| **红岩绿洲 (`#desert`)** | 细腻风纹金沙沙丘、层理红砂岩峡谷与自然拱门、柔边月牙绿洲泉眼与棕榈/胡杨林、发光地下含水层地质剖面、游牧条纹帐篷与篝火火星、留足迹的骆驼商队/耳廓狐/沙鹰/沙蜥/泉鱼/绿洲萤火虫；专属天气：`烈日晴空 / 流沙微风 / 沙尘暴 / 大漠骤雨` | [`src/worlds/desertWorld.js`](./src/worlds/desertWorld.js) |
| **银河星盒 (`#galaxy`)** | 黑曜石星图底座之上悬浮 3D 银河系旋臂，**太阳系为核心主角**（动态日珥太阳、水/金/地+月/火/小行星带/木+大红斑+卫星/土星卡西尼光环/天王/海王八大行星与哈雷彗星），四周悬浮**仙女座 M31、草帽 M104、涡状 M51、猎户座大星云 M42**——**点击任意行星或星系均可平滑放大追踪观赏**；专属天象：`深空静谧 / 英仙流星雨 / 太阳风暴 / 星云极辉` | [`src/worlds/galaxyWorld.js`](./src/worlds/galaxyWorld.js) |
| **同心双环时间四季盘** | 右下角同心圆盘：内环调控 0–24 小时昼夜循环，外环连续切换四季/星纪轮回，点击标签或拖动圆环即时响应 | [`src/ui/controls.js`](./src/ui/controls.js) |
| **四生态空间声景** | 基于 Web Audio API 实时合成山谷溪瀑、海洋涌浪气泡、沙漠风沙篝火、深空星海谐振四套程序化空间声景 | [`src/audio/soundscape.js`](./src/audio/soundscape.js) |

---

## 交互探索指南

### 3D 场景直接交互

| 交互对象 | 操作方式 | 场景反馈 |
| --- | --- | --- |
| **太阳 / 月亮** | 单击 | 白天映出瀑雾微虹；夜晚划过许愿流星 |
| **云朵** | 单击 | 触发云朵回弹并在局部降下阵雨 |
| **瀑布 / 冰锥** | 单击 | 常温下切换瀑布流速并增强微虹；冬季击碎冰锥落水溅起涟漪 |
| **果树 / 树冠** | 单击 | 轻晃树冠，摇落几颗熟果弹跳落入草地或湖面，惊起飞鸟 |
| **木屋 / 烟囱** | 单击 | 开关木屋暖光灯火，或从烟囱吹出上升烟圈 |
| **码头 / 小木船** | 单击 | 轻晃小船、抛洒鱼食吸引锦鲤，并惊起码头栖息的飞鸟 |
| **湖面** | 单击 / 双击（支持手机双击） | 单击激起扩散水波与惊散锦鲤；双击投入漂浮鱼食颗粒 |
| **沼泽** | 单击 | 冒出沼泽气泡、唤醒萤火虫并让青蛙跳跃 |
| **草地地面** | 单击 | 白天绽放野花，夜晚点亮微光蘑菇 |
| **划风笔刷** | 工具栏开启或 `Shift` + 拖动 | 吹动草坪、飘落花叶与生态箱内微风 |

### 界面控制与快捷键

| 控制项 | 位置 | 说明 |
| --- | --- | --- |
| **时间与四季轮回盘** | 右下角 | 拖动内环调节时间（0–24h），拖动外环切换四季（春 / 夏 / 秋 / 冬），点击中心按钮开启/暂停自动轮回 |
| **天气菜单** | 右下角工具栏 | 切换 `晴朗`、`细雨/飘雪`、`雷雨/暴雪`、`薄雾`（冬季自动转为降雪） |
| **镜头预设** | 右上角相机图标 | 快速切换 `全景 · 书桌生态`、`特写 · 群峰飞瀑`、`特写 · 林间小屋`、`特写 · 幽静沼泽` |
| **环境与画质工具** | 右下角滑块图标 | `轻晃微风`、`划风笔刷`、`展陈缓游`、`玻璃壁` 开关、`微距景深` 开关、`画质 · 流畅/高清` 切换 |
| **纯享观景模式** | 右上角眼睛图标 / `H` 键 | 隐藏或恢复全部 HUD 界面，沉浸式观赏生态箱 |

---

## 渲染管线与性能优化

为保证普通笔记本与集成显卡设备也能流畅浏览，项目在渲染管线与几何管理上做了以下针对性优化：

- **资源瘦身与快速加载**：清理冗余高模并将全部 PBR 贴图转换为 WebP，整站资源体积从约 35 MB 压缩至 **4.83 MB**。
- **几何轻量化与合批**：以程序化雕刻花岗岩（320 面）配合 `InstancedMesh` 合批渲染山岩、溪石与岸石，以轻量管状树皮模型替代高面数沼泽枯木扫描，果树果实单批次 `InstancedMesh` 渲染，并移除湖底卵石、蕨类、苔藓和芦苇的冗余阴影投射。
- **GPU 驱动植被动画**：落叶冠层、果实与松枝摆动通过 `onBeforeCompile` 注入顶点着色器计算，消除每帧 CPU 端两千余实例矩阵重算；仅在季节权重或积雪变化时按需更新实例颜色。
- **三档自适应画质与移动端适配**：支持 **「节能 / 流畅 / 高清」** 三档切换，根据实时帧率自动降档保流畅，手机端自动切换节能配置并启用触控响应式布局；切出标签页自动暂停渲染与声景，支持 WebGL 上下文丢失自动恢复。
- **离屏水体与阴影节流**：折射与反射离屏渲染目标使用 `UnsignedByteType`、并在离屏通道临时隐藏高密度草坪/天气粒子/装饰细节；湖面平面反射隔帧刷新，体积云采用 2 层 `fbm3D` 与 SDF 阴影估算，太阳阴影贴图按需节流刷新。

---

## 本地运行

### 环境要求
- Node.js 18+
- npm

### 安装与启动

```bash
git clone https://github.com/923hhh/Microcosm.git
cd Microcosm
npm install
npm run dev
```

启动后访问本地开发服务器（默认 `http://localhost:5173/`）。

### 生产构建与预览

```bash
npm run build
npm run preview
```

仓库已配置 [GitHub Actions 自动部署流程](./.github/workflows/deploy.yml)，推送至 `main` 分支后会自动构建 `./dist` 并同步发布到 `gh-pages` 分支。

---

## 项目结构

<details>
<summary>点击展开完整目录树</summary>

```text
micro-terrarium/
├── .github/workflows/
│   └── deploy.yml                 # GitHub Pages 自动构建与发布工作流
├── docs/
│   └── preview.png                # README 展示预览图
├── index.html
├── package.json
├── vite.config.js
├── scripts/
│   └── fetch-assets.mjs           # Poly Haven CC0 资源拉取脚本
├── public/
│   ├── .nojekyll
│   └── assets/                    # 3D 模型、HDRI 与 PBR 贴图资源（CC0）
└── src/
    ├── main.js                    # 渲染管线、后期通道、画质控制与主循环
    ├── assets/assetLoader.js      # GLTF/HDRI/贴图加载与雕刻岩石几何生成
    ├── audio/soundscape.js        # Web Audio 空间化自然声景
    ├── interaction/interactor.js  # 射线拾取与物理交互响应
    ├── scene/                     # 生态箱子系统（地形、水体、云雾、天象、建筑、动植物等）
    ├── styles/main.css            # 界面样式
    ├── textures/proceduralTextures.js
    └── ui/controls.js             # 同心时间四季盘与工具控制面板
```

</details>

---

## 资源致谢

本项目使用的部分 3D 模型、HDRI 环境光照与 PBR 材质贴图来自 [Poly Haven](https://polyhaven.com/)，遵循 **CC0 1.0 Universal** 公共领域许可协议。
