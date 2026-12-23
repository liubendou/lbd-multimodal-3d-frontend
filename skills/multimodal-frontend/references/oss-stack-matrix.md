# 顶级开源库黄金组合矩阵（OSS Stack Matrix）

站在顶级图形与动效开源库的肩膀上，而不是用 CSS 硬搓复杂物理、滚动与 3D。选型核心原则：**每个职责只选 1 个最强库，杜绝双引擎打架。**

---

## 1. 按职责分层的推荐栈

### A. 3D 渲染与空间引擎
| 层次 | 首选开源库 | 适用场景与核心价值 |
| :--- | :--- | :--- |
| **React 3D 渲染主引擎** | `three` + `@react-three/fiber` (`R3F`) | 声明式管理 Three.js 场景、生命周期与响应式画布，生态最全 |
| **硬表面参数化建模引擎** | `sculta`（纯 Rust CLI / MCP，推荐 `wrong-nebula/sculta`） | 毫秒级纯 CPU 生成水密多部件 `.glb` + 4 视图预览 `.png` + 同源三视图工程蓝图 `.svg` |
| **3D/UI 零重渲染状态桥** | `zustand` | UI 控件改状态、R3F `useFrame` 通过 `useStageStore.getState()` 直读，完全避免 `<Canvas>` 重渲染 |
| **3D 高级组件库** | `@react-three/drei` | 开箱即用 `<Environment>`、`<Lightformer>`、`<MeshTransmissionMaterial>`、`<Float>`、`<Sparkles>`、`<ContactShadows>`、`useGLTF` |
| **电影级后处理** | `@react-three/postprocessing` + `postprocessing` | 高性能合并渲染通道：选择性 `<Bloom>`、`<DepthOfField>`、`<Noise>`（胶片颗粒）、`<Vignette>`、`<ToneMapping>` |
| **轻量纯 JS 3D** | `three` (原生) / `ogl` | 无 React 场景或追求极小包体（`ogl` ~30KB，写全屏 Shader 极爽） |
| **物理模拟（按需）** | `@react-three/rapier` | Rust/WASM 驱动的高性能刚体碰撞、重力、弹力交互（仅在有真实物理玩法时引入） |
| **下一代 WebGPU / 节点材质** | `three/tsl`（Three Shading Language） | 编写同时兼容 WebGPU 与 WebGL2 的节点式材质与计算粒子 |

### B. 滚动叙事与编排动效
| 层次 | 首选开源库 | 适用场景与核心价值 |
| :--- | :--- | :--- |
| **丝滑惯性滚动** | `lenis` | Awwwards 标配阻尼滚动，与 GSAP ScrollTrigger 天然同步 |
| **时间轴与滚动叙事** | `gsap`（含 `ScrollTrigger`、`SplitText` 替代方案） | 复杂多阶段编排、吸顶分镜（Pin）、逐帧进度驱动（Scrub）无敌 |
| **React 组件微交互与布局过渡** | `motion`（原 `framer-motion`） | 共享元素过渡（`layoutId`）、弹簧阻尼、弹窗/Tab/列表丝滑状态切换 |
| **交互式矢量状态机动画** | `@rive-app/react-canvas` | 替代笨重 GIF/Lottie，支持光标跟随、悬停、点击实时切换状态机 |
| **2D GPU 图形/海量粒子** | `pixi.js` | 需要渲染数千 2D 精灵、滤镜、水波位移图且不需 3D 透视时选用 |

> **防冲突规则**：
> - 页面主滚动叙事（Pin / Scrub / 相机联动）统一交给 **`Lenis + GSAP ScrollTrigger`**。
> - 组件局部交互（按钮、Tab、抽屉、共享卡片展开）交给 **`Motion`** 或精准 CSS transition。
> - **禁止**对同一个 DOM 节点同时绑定 GSAP tween 和 Motion `animate`。

### C. 无头 UI 底座、排版与图标
| 层次 | 首选开源库 | 适用场景与核心价值 |
| :--- | :--- | :--- |
| **无障碍交互底座** | `@base-ui-components/react` 或 `@radix-ui/react-*` | 保证 Dialog/Tabs/Select/Tooltip 的键盘导航与 ARIA 完整，零样式束缚 |
| **CSS 工具层** | `tailwindcss` v4 + `clsx` + `tailwind-merge` | 快速定义 `@theme` 视觉圣经 Token 与响应式排版 |
| **图标体系** | `lucide-react` / `@phosphor-icons/react` | 风格极度统一（`Phosphor` 的 `thin`/`light`/`duotone` 尤其适合高级感品牌站） |
| **高质感字体（Fontsource / Google Fonts）** | 见下表 | 绝不退回系统默认 Arial/Inter 千篇一律感 |

### D. 推荐字体搭配参考（避免默认单一 Inter）
- **科技旗舰 / 精密硬件**：`Space Grotesk` 或 `Syne`（展示） + `Plus Jakarta Sans` / `DM Sans`（正文）
- **先锋杂志 / 建筑艺术**：`Instrument Serif` 或 `Cormorant Garamond`（展示） + `Switzer` / `Manrope`（正文）
- **东方新中式 / 现代中文品牌**：`Noto Serif SC`（高对比衬线标题） + `Noto Sans SC` / `HarmonyOS Sans`（正文）
- **未来感 / 实验创意**：`Clash Display` / `Unbounded`（展示） + `Satoshi` / `Geist`（正文）

---

## 2. 按档位的一键安装命令模板

### Tier 1（电影质感 2.5D 官网）
```bash
npm install gsap lenis motion lucide-react clsx tailwind-merge
```

### Tier 2（旗舰交互 3D 体验站，最常用）
```bash
npm install three @types/three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing gsap lenis zustand lucide-react clsx tailwind-merge
```

### 资产优化离线工具（按需 npx 调用，不进生产依赖）
```bash
# GLB 模型压缩（Draco 几何 + WebP 纹理）
npx @gltf-transform/cli optimize input.glb output.glb --compress draco --texture-compress webp

# GLB 一键转强类型 R3F 组件
npx gltfjsx public/models/hero.glb --types --transform --output src/components/three/HeroModel.tsx
```

---

## 3. 高频踩坑避雷清单

1. **React 19 与 R3F 版本对齐**：
   - React 19 项目必须安装 `@react-three/fiber@^9` 与 `@react-three/drei@^10`；React 18 项目对应 `@react-three/fiber@^8` 与 `@react-three/drei@^9`。安装后立刻执行一次 `npm run build` 验证类型与 peerDependencies。
2. **Next.js SSR 报错 (`window is not defined`)**：
   - 任何导入 `three` / `R3F` / `Lenis` 的模块必须加 `'use client'`，且 3D 场景组件在页面中用 `dynamic(() => import('./Scene'), { ssr: false })` 引入。
3. **GSAP ScrollTrigger 在 React StrictMode 下内存泄漏**：
   - 必须使用 `gsap.context(() => { ... }, containerRef)` 包裹所有动画，并在 `useEffect` 返回 `() => ctx.revert()`（或直接使用 `@gsap/react` 的 `useGSAP`）。
4. **Canvas 吞掉页面滚动事件**：
   - 背景型 3D 画布默认加 `pointer-events: none`，鼠标位置通过 `window.addEventListener('pointermove', ...)` 写入 `ref`，避免 Canvas 拦截文字选中和移动端手势滚动。
5. **移动端高 DPR 炸显存**：
   - `<Canvas dpr={[1, 1.75]}>` 限制最高像素比（禁止无上限 `window.devicePixelRatio` 在 3x 手机屏上渲染 9 倍像素）。
