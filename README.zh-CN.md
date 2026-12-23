<div align="center">

# lbd-multimodal-3d-frontend

**AI Agent 多模态创意前端技能 + 完整可运行 3D Showcase：在同一份《视觉圣经》下，融合 AI 生图纹理、Sculta / Three.js 参数化 3D 建模与顶级开源动效（`R3F`、`GSAP`、`Lenis`、`Zustand`）。**

[English](./README.md) · [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-16181A.svg)](./LICENSE)
[![Skill Ready](https://img.shields.io/badge/Agent_Skill-multimodal--frontend-D84A1B.svg)](./skills/multimodal-frontend/SKILL.md)
[![Three.js / R3F](https://img.shields.io/badge/React_19_+_R3F-9.x-16181A.svg)](./examples/kon-01-studio)
[![Sculta](https://img.shields.io/badge/3D_Model-208KB_Watertight_GLB-52575C.svg)](./examples/kon-01-studio/models/kon01.sculta)

<br />

<img src="./docs/showcase/hero.jpg" alt="KŌN-01 首屏 — 冷钛铝喷砂机身与径向车削黄铜旋钮" width="100%" />

</div>

---

## 为什么做这个项目

绝大多数 AI 生成的前端容易卡在“纯 HTML/CSS 色块 + 违和网图 + 塑料感 3D 玩具”的天花板。

**`multimodal-frontend`** 为你的 AI 编程助手（Claude Code、Cursor、Codex、Antigravity 等）提供一套**导演级五阶段生产管线**：

```text
两阶段《视觉圣经》(Stage 1)
   ├── 锁定色板 · 唯一主光方向 · 字体组合 · 三量化旋钮
   ▼
技术栈选型 (Stage 2)              ──► 每个职责只选 1 个最强开源库
   ▼
多模态资产工厂 (Stage 3)
   ├── 3A. AI 生图与 PBR 贴图     ──► WebP 漫反射、派生凹凸/粗糙度图、静态兜底主图
   └── 3B. 四轨道 3D 管线         ──► Sculta 参数化建模 (.glb + blueprint.svg) / R3F Shader / 2.5D / gltf-transform
   ▼
零重渲染编排 (Stage 4)
   └── Lenis + GSAP ScrollTrigger + Zustand + R3F useFrame 帧率无关阻尼
   ▼
美术总监 + 性能双闭环验收 (Stage 5)
   └── 真实浏览器多视口审片 (1440×900 & 390×844) + Chanel 减法复查
```

---

## 实拍展示：KŌN-01 Studio（由本技能端到端构建）

以下截图均为 [`examples/kon-01-studio`](./examples/kon-01-studio) 的真实浏览器实拍。核心 3D 硬件由 [`sculta`](https://github.com/wrong-nebula/sculta) 在 CPU 上用 **`65.76ms`** 生成（**208 KB 水密 GLB**），并同源直出 **`1200×900` 正交工程蓝图 SVG** 与 **WebP PBR 贴图**。

| 首屏定场与径向车削黄铜高光 | 三层同轴爆炸拆解（滚动驱动） |
| :---: | :---: |
| <img src="./docs/showcase/hero.jpg" alt="KŌN-01 首屏" width="100%" /> | <img src="./docs/showcase/exploded.jpg" alt="KŌN-01 三层同轴拆解" width="100%" /> |
| **实时切色与同步模拟增益旋钮** | **Sculta 同源正交工程蓝图（1.6× 缩放）** |
| <img src="./docs/showcase/craft.jpg" alt="KŌN-01 触感与工艺" width="100%" /> | <img src="./docs/showcase/blueprint.jpg" alt="KŌN-01 工程蓝图" width="100%" /> |

<details>
<summary><b>移动端竖屏实拍（390×844 @2×）</b></summary>
<br />
<p align="center">
  <img src="./docs/showcase/mobile.jpg" alt="KŌN-01 移动端首屏" width="320" />
</p>
</details>

### KŌN-01 实测资产与构建指标

| 资产 / 检查项 | 实测数据 | 校验来源 |
| :--- | :--- | :--- |
| 参数化模型源码 | `kon01.sculta` · **`65.76ms`** 纯 CPU 求值 · `9` 个独立部件 · `24` 片实例化散热格栅（共享 `1` 原型） | `sculta eval --scene --smooth 35 --strict --critique` |
| 生产 GLB 模型 | `public/models/kon01.glb` · **`208 KB`** · `5,726` 面 / `2,929` 顶点 · **`WT=ok`** · `NM=0` · `B=0` | `sculta inspect` |
| 物理包围尺寸 | `140.000 × 88.000 × 31.400 mm` | `sculta eval` / `blueprint.svg` |
| 同源工程蓝图 | `public/assets/blueprint.svg` · **`1200 × 900`** 正交三视图 + 等轴测 3/4 | 同源 `sculta --draw` 直出 |
| WebP 静态兜底图 | `hero-fallback.webp` · **`55 KB`**（`1344 × 756`） | `magick identify` |
| WebP PBR 贴图组 | `metal-albedo`（`116 KB`）· `metal-bump`（`93 KB`）· `metal-roughness`（`74 KB`）· `stone-surface`（`23 KB`），均为 `1024 × 1024` | `magick identify` |
| 类型检查与构建 | `npx tsc -p tsconfig.app.json --noEmit && npm run build` — **0 错误** | 发布前独立构建验证 |

---

## 一键安装技能

### 方式一：一键安装（`skills` CLI）

```bash
npx skills add liubendou/lbd-multimodal-3d-frontend
```

### 方式二：手动复制

克隆仓库后将 `skills/multimodal-frontend/` 复制到你的 Agent 技能目录：

```bash
git clone https://github.com/liubendou/lbd-multimodal-3d-frontend.git
cp -r lbd-multimodal-3d-frontend/skills/multimodal-frontend ~/.claude/skills/
```

兼容常见技能目录：`~/.claude/skills/`、`~/.cursor/skills/`、`~/.codex/skills/`、`~/.gemini/config/skills/`。

---

## 技能内容一览（`skills/multimodal-frontend/`）

| 文件 | 核心作用 |
| :--- | :--- |
| [`SKILL.md`](./skills/multimodal-frontend/SKILL.md) | 4 档位路由（`Tier 0–3`）、三设计旋钮（`Variance / Motion / Density`）、五阶段导演管线与六大反翻车红线 |
| [`references/oss-stack-matrix.md`](./skills/multimodal-frontend/references/oss-stack-matrix.md) | 顶级开源库矩阵（`three`、`R3F`、`drei`、`postprocessing`、`sculta`、`lenis`、`gsap`、`motion`、`zustand`、`tailwindcss v4`）、字体搭配、安装命令与 React 19 / SSR / ScrollTrigger 避雷清单 |
| [`references/visual-asset-pipeline.md`](./skills/multimodal-frontend/references/visual-asset-pipeline.md) | 五段式视觉圣经锁死 Prompt 模板、WebP 压缩预算（`Hero ≤ 350 KB`）与 ImageMagick 派生 Bump/Roughness PBR 贴图配方 |
| [`references/3d-modeling-pipeline.md`](./skills/multimodal-frontend/references/3d-modeling-pipeline.md) | 四轨道 3D 路由、Sculta 参数化建模配方（`unwrap`、径向车削切线、`vcolor AO`、`inst()`）、`<Environment frames={1}>` + `<Lightformer>` 虚拟棚拍布光，以及动态 3D 主角**双层程序化径向渐变贴地影**避坑方案 |
| [`references/choreography-and-qa.md`](./skills/multimodal-frontend/references/choreography-and-qa.md) | 零重渲染 `Lenis + GSAP ScrollTrigger + Zustand + R3F` 联动桥、`onLeave` + `onLeaveBack` 双归零、移动端/竖屏上下分屏净空构图、真实浏览器多视口审片 SOP，以及可选 `33.333ms` 虚拟时钟 1080p 逐帧母带录制技巧 |

---

## 本地运行 KŌN-01 Showcase

```bash
cd examples/kon-01-studio
npm ci
npm run dev
```

或执行类型检查与生产构建预览：

```bash
cd examples/kon-01-studio
npm run typecheck
npm run build
npm run preview
```

### 运行时依赖栈（`examples/kon-01-studio/package.json`）

- **UI 与构建**：React `19.3`、Vite `8.4`、TypeScript `7.1`、Tailwind CSS `4.3`、`lucide-react`
- **3D 渲染**：Three.js `0.187`、`@react-three/fiber` `9.8`、`@react-three/drei` `10.7`、`@react-three/postprocessing` `3.2`
- **动效与状态**：GSAP `3.15`（`ScrollTrigger`）、Lenis `1.3`、Zustand `5.1`

---

## 常规 AI 写前端 vs. 本技能管线

| 维度 | 常规 AI 前端 | `multimodal-frontend` 管线 |
| :--- | :--- | :--- |
| 视觉指导 | 随手配色、容易落入暖米陶土或紫绿霓虹套路 | 两阶段**《视觉圣经》**锁死色板、唯一主光方向、字体与三量化旋钮 |
| 3D 几何体 | 粗陋几何块或未压缩大模型，缺乏 UV 与光泽 | **四轨道路由**；Sculta 参数化 CAD 输出水密、多部件、LSCM UV 与径向切线 GLB |
| 工程蓝图 | 手画假示意图，与 3D 尺寸脱节 | 由 3D 源码**同源直出 SVG 三视图蓝图** |
| 阴影与性能 | 实时重阴影、`ContactShadows` 随旋转硬边裁剪、`useFrame` 调 `setState` | 静态烘焙 `<Environment frames={1}>`、双层径向渐变贴地影、零重渲染状态桥 |
| 滚动与竖屏 | 快速回滚零件悬空卡住；手机端半透明灰盒压死 3D | `onLeave` + `onLeaveBack` 双归零；竖屏上半透明紧凑控件 + 下半屏 3D 净空 |

---

## 仓库目录结构

```text
lbd-multimodal-3d-frontend/
├── README.md                    # 英文主 README
├── README.zh-CN.md              # 中文 README
├── LICENSE                      # MIT License
├── CHANGELOG.md                 # v1.0.0 发布说明
├── docs/
│   └── showcase/                # 实拍 Showcase 图（hero / exploded / craft / blueprint / mobile）
├── skills/
│   └── multimodal-frontend/     # 可一键安装的 AI Agent 技能与 4 篇参考文档
│       ├── SKILL.md
│       └── references/
└── examples/
    └── kon-01-studio/           # 完整可运行 React 19 + R3F + Sculta Showcase
```

---

## 致谢与协议

- 感谢 [Sculta](https://github.com/wrong-nebula/sculta)、[Three.js](https://threejs.org/)、[React Three Fiber](https://docs.pmnd.rs/react-three-fiber)、[Drei](https://github.com/pmndrs/drei)、[GSAP](https://gsap.com/)、[Lenis](https://lenis.darkroom.engineering/)、[Zustand](https://github.com/pmndrs/zustand) 等优秀开源项目。
- 本项目基于 [MIT License](./LICENSE) 开源 © 2026 [liubendou](https://github.com/liubendou)。
