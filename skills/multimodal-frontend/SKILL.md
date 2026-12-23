---
name: multimodal-frontend
description: >-
  多模态创意前端制作管线：将「AI 生图视觉资产 + Sculta/3D 建模/Shader + 顶级开源动效/渲染库」在统一美术指导与性能预算下深度融合，
  打造 Awwwards / 旗舰产品发布级网页体验。
  当用户要求制作高视觉冲击力官网、品牌/产品发布页、3D 交互展厅、作品集、滚动叙事长页、创意落地页，
  或明确要求结合 AI 生图、Sculta 建模、Three.js/R3F 3D 场景、Shader 与顶级开源前端库时触发。
  不用于纯后台 CRUD 表单、密集数据表格或无视觉诉求的静态文档站（此类场景优先使用 frontend-ui-engineering）。
---

# Multimodal Frontend Studio（生图 × Sculta/3D × 顶级开源库）

破除“前端 = 纯文本写 HTML/CSS + 渐变占位块”的天花板。顶级前端的本质是：

> **统一美术指导（Visual Bible） × 定制视觉资产（生图/纹理） × 空间与图形（Sculta/3D/Shader） × 顶级开源引擎（动效/滚动/交互） × 实时性能预算**

本技能与 `gemini-frontend-design`（排版/文案净化）及 `frontend-ui-engineering`（组件架构/无障碍）互补，吸收了 `wrong-nebula/sculta`、`anthropics/frontend-design`、`taste-skill`、`ui-skills` 与 `threejs-skills` 的实战精华，专攻**多模态视觉资产生产、Sculta/3D 建模压缩、创意开源库编排与 60FPS 验收闭环**。

---

## 1. 先定档位与三旋钮校准（禁止为 3D 而 3D）

开工前先按页面目标锁定档位与 3 个量化旋钮（1–10 分，避免模糊形容词）：

| 档位 | 适用场景 | 推荐旋钮 `(Variance / Motion / Density)` | 视觉与引擎组合 |
| :--- | :--- | :--- | :--- |
| **Tier 0 · 克制工具** | 后台管理、文档站、数据控制台 | `2 / 2 / 8` | **不启重 3D**；退回 `frontend-ui-engineering` + `gemini-frontend-design` |
| **Tier 1 · 电影质感 2.5D** | 品牌官网、SaaS 落地页、作品集 | `7 / 6 / 4` | 定制 AI 生图（Hero/去背/纹理）+ `Lenis` + `GSAP`/`Motion` + 轻量 Shader 或 2.5D 视差 |
| **Tier 2 · 旗舰交互 3D（默认）** | 硬件/软件发布页、Awwwards 级体验站 | `8 / 8 / 3` | Visual Bible + AI 生图/PBR 贴图 + `Sculta`/R3F 交互 3D 舞台（滚动/鼠标强耦合）+ `Lenis` + `GSAP` |
| **Tier 3 · 全空间展厅** | 3D 产品配置器、虚拟展馆、艺术实验 | `9 / 9 / 2` | 全屏 3D 舞台 + 多部件轻量化 `.glb` + 多机位镜头/爆炸拆解 + 静态高清图降级层 |

> 旋钮定义：`DESIGN_VARIANCE`（1=严谨对称，10=破格非对称编辑部布局）、`MOTION_INTENSITY`（1=极简 hover，10=滚动分镜+相机联动）、`VISUAL_DENSITY`（1=画廊大留白，10=密集信息面板）。

---

## 2. 五阶段导演式制作管线

### Stage 1：两阶段《视觉圣经（Visual Bible）》（强制前置，防“缝合怪”与默认套路）
**Pass 1（起草 ≤15 行）**：在生图、建模或写代码前锁定 6 个唯一锚点，后续**生图 Prompt、Sculta/3D 材质光影、CSS Tokens 全部从此派生**：
1. **题材原点与唯一主角（Spend Boldness in One Place）**：只选**一个**视觉主角（如 3D 产品本体或全屏沉浸画布），其余区域保持克制留白。
2. **材质与唯一主光源方向**：如“阳极氧化铝 + 烟熏玻璃；左上 45° 软箱主光 + 右后冷青轮廓光”（生图与 3D 灯光方向严格一致）。
3. **色板 Token（4–5 个命名 Hex）**：基底、次表面、主/辅文字、唯一强调色。
4. **字体组合（≤2 套）** + 三旋钮数值。
5. **镜头与滚动叙事**：ASCII 布局草图 + 3–5 章节推进节奏（避开老套 50/50 首屏分栏）。
6. **性能与降级红线**：资源上限、目标帧率、低端机静态兜底方案。

**Pass 2（反默认自检，开工前必做）**：反问自己——*“如果把客户换成一个完全不同的行业，这套配色/构图/动效是不是原封不动也能套？”* 若是，立刻替换掉落入默认套路的轴（例如随手选的暖米白+陶土红、或暗黑+紫/绿霓虹），说明改了什么后再动手。

### Stage 2：技术栈选型与项目脚手架
按需读取 [references/oss-stack-matrix.md](./references/oss-stack-matrix.md) 锁定黄金组合，严禁双动效库抢管同一 DOM 节点。3D/UI 跨层共享状态用 `Zustand`（在 `useFrame` 中用 `getState()` 零重渲染读取）。

### Stage 3：多模态资产工厂（并行生产，拒绝占位灰块）
**3A. AI 视觉资产（生图 / 纹理 / 兜底图）** → 详见 [references/visual-asset-pipeline.md](./references/visual-asset-pipeline.md)
- 优先调用 `image-generator` subagent（或 `gemini-api image`）产出项目内资产（`public/assets/`），**绝不编造外部图床 URL**。
- 所有 Prompt 共用 Stage 1 的 `[Lighting Lock]` 与 `[Palette]`，按容器真实比例生成并为标题预留负空间；入库前用 `magick` 压成 `.webp`（Hero ≤ 350KB，配图 ≤ 120KB）。

**3B. 3D 建模与图形资产** → 详见 [references/3d-modeling-pipeline.md](./references/3d-modeling-pipeline.md)
按题材自动路由 4 条 3D 轨道（**硬表面/产品/建筑优先用`sculta`**）：
1. **Sculta 精准参数化建模（硬表面/硬件/机械/建筑首选）**：纯 Rust 引擎 `sculta` 1–2 次批处理产出 **多部件水密 `.glb` + 4 视图自审 `preview.png` + 同源三视图工程蓝图 `blueprint.svg`**（零 GPU 占用，支持 `unwrap()` 贴 AI 纹理、`tangents("radial")` 车削金属各向异性、`vcolor(ao=)` 烘焙 AO、`pivot()` 铰链轴与 `decal_anchor` 贴花锚点）。
2. **R3F 程序化雕塑 + PBR/GLSL Shader（抽象艺术/流体/粒子/光学玻璃）**：`R3F + drei`、`InstancedMesh`、自定义 Shader 与 `MeshTransmissionMaterial`。
3. **AI 生图 + 2.5D 深度视差舞台（写实人物/复杂场景/生物）**：主图 + 深度图驱动 Three.js 视差与光影扫射 Shader。
4. **外部 AI 3D 模型 / Blender 资产（有机角色雕塑 / Tripo / Meshy / Hunyuan3D）**：强制经 `gltf-transform`（Draco + WebP）压缩并用 `gltfjsx` 转强类型组件。

### Stage 4：引擎装配与滚动叙事编排
按需读取 [references/choreography-and-qa.md](./references/choreography-and-qa.md)：
- **零重渲染耦合**：`Lenis + GSAP ScrollTrigger` 与鼠标坐标写入可变 `ref` / `Zustand`，在 `useFrame` 用 `THREE.MathUtils.damp`（帧率无关阻尼）驱动 3D 相机、零件爆炸拆解与 Shader Uniforms。
- **棚拍布光与优雅降级**：PBR 材质必配 `<Environment frames={1}>` + `<Lightformer>` 虚拟棚拍灯箱；画布必包 `<ErrorBoundary>` + `<Suspense>`，弱 WebGL / `webglcontextlost` / `prefers-reduced-motion` 无缝回退到同视角 AI 渲染图。

### Stage 5：美术总监（Chanel 减法）+ 性能双闭环实测验收
交付前必须 `npm run build` 并启动本地预览，用真实浏览器（`browser` subagent 或 Chrome DevTools MCP）拍齐桌面首屏/中段/底栏 + `390×844` 移动端审片，详见 [references/choreography-and-qa.md](./references/choreography-and-qa.md)。

---

## 3. 六大反翻车红线（Anti-Slop & Performance Guardrails）

1. **禁止“画风割裂缝合怪”**：生图光影、3D 反射与 UI 色板必须全部同源于 Visual Bible。
2. **拦截新一代 AI 审美破绽**：除非用户明确点名，否则避免随手落入五大高频默认——① 暖米白 `#F4F1EA` + 衬线 + 陶土红 `#D97757`；② 暗黑底 + 单一荧光紫/酸绿；③ 全站无脑细黑线零圆角报纸风；④ 千篇一律等宽圆角柔灰阴影卡片；⑤ 到处贴 `ALL-CAPS` 眉标、`A · B · C` 中点串、`01/02` 伪编号、按钮强加 `→`、或每个区块都来一套 `fade-and-slide-up`。
3. **Chanel 减法法则**：交付前像照镜子一样**主动拿掉一处多余装饰/冗余动效**，让视觉主角真正呼吸。
4. **合成层与滤镜红线**：UI 动画只动 `transform`/`opacity`/`clip-path`（禁动画 `width/height/top/left`）；禁止大面积动态 `backdrop-filter: blur(>10px)` 叠加 WebGL 杀帧率；禁止 `useFrame` 调 `setState`。
5. **禁止未压缩巨型资产进首屏**：单 `.glb` ≤ 3MB（理想 < 1MB），Hero 图 ≤ 350KB，离屏 Canvas 自动休眠。
6. **禁止牺牲可读性与可访问性**：叠加文字保 WCAG AA 对比度；交互控件全键盘可达；文案用主动动词、说人话、不写空洞营销废话。

---

## 4. `references/` 按需加载路由

| 场景 / 阶段 | 按需读取文件 |
| :--- | :--- |
| 选择 3D/动效/Shader/状态桥/UI 顶级开源库与依赖安装 | [references/oss-stack-matrix.md](./references/oss-stack-matrix.md) |
| 写一致性生图 Prompt、纹理派生、WebP 压缩与蓝图联动 | [references/visual-asset-pipeline.md](./references/visual-asset-pipeline.md) |
| Sculta 参数化建模配方与铁律、R3F 棚拍布光、2.5D 视差、GLB 压缩 | [references/3d-modeling-pipeline.md](./references/3d-modeling-pipeline.md) |
| Lenis+GSAP+Zustand+R3F 联动、动效性能红线、浏览器审片验收 | [references/choreography-and-qa.md](./references/choreography-and-qa.md) |
