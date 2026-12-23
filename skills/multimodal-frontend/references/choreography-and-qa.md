# 滚动叙事编排与真实浏览器双闭环验收（Choreography & QA）

资产和 3D 做好后，决定用户是觉得“惊艳沉浸”还是“卡顿割裂”的，是**滚动/指针编排的丝滑度**与**真实浏览器验收的严谨度**。

---

## 1. 零重渲染联动模式：`Lenis + GSAP ScrollTrigger + Zustand + R3F`

**铁律**：严禁把滚动进度 `scrollProgress` 或鼠标坐标放进 React `useState`！高频连续量走可变 `ref` 桥，离散业务交互（当前拆解模式、机身配色、机位切换）走 `Zustand` 并于 `useFrame` 内用 `useStageStore.getState()` 直读，确保 `<Canvas>` 全程零多余重渲染。

### 1.0 动效性能硬红线（借鉴 `ui-skills / fixing-motion-performance`）
1. **只动 GPU 合成层属性**：DOM 动画仅允许改变 `transform`、`opacity`、`clip-path`；严禁动画化 `width`、`height`、`top`、`left`、`margin`、`padding` 触发每帧重排（Layout Thrashing）。
2. **DOM 读写严格分批**：禁止在同一帧交替读取 `getBoundingClientRect()` / `offsetHeight` 与修改样式；滚动联动一律交给 `Lenis + ScrollTrigger`、CSS `animation-timeline` 或 `IntersectionObserver`，禁止高频手写 `window.onscroll` 轮询。
3. **模糊与滤镜红线**：在叠加 WebGL Canvas 的页面上，禁止全屏大面积 `backdrop-filter: blur(>10px)`，更禁止在连续动画循环里动态改变 CSS `blur` 半径（会直接把帧率打腰斩）。
4. **编排克制优于满屏淡入**：把动效预算集中花在**1 个标志性主舞台分镜/交互高光**，严禁给每个普通卡片千篇一律套上 `fade-and-slide-up` 与 `hover:scale`。

### 1.1 共享状态桥（`src/lib/stage-bridge.ts`）
```ts
export const stageState = {
  scrollProgress: 0, // 0..1 全局滚动进度
  sectionIndex: 0,   // 当前所在章节
  pointerX: 0,       // -1..1 归一化指针 X
  pointerY: 0,       // -1..1 归一化指针 Y
}
```

### 1.2 Lenis + ScrollTrigger 同步初始化（React StrictMode 安全）
```tsx
import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stageState } from '@/lib/stage-bridge'

gsap.registerPlugin(ScrollTrigger)

export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true })
    lenis.on('scroll', (e: { progress: number }) => {
      stageState.scrollProgress = e.progress
      ScrollTrigger.update()
    })

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onMove = (e: PointerEvent) => {
      stageState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      stageState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onMove)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}
```

### 1.3 R3F 内部帧无关阻尼联动（60Hz / 120Hz 屏幕速度完全一致）
```tsx
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { stageState } from '@/lib/stage-bridge'

export function HeroRig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!group.current) return
    const p = stageState.scrollProgress
    // 用 damp 而非固定系数 lerp，保证 60Hz 和 144Hz 屏幕体感完全一致
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      p * Math.PI * 1.4 + stageState.pointerX * 0.28,
      4.5,
      delta
    )
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      stageState.pointerY * 0.16,
      4.5,
      delta
    )
    // 相机沿滚动柔和推拉
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 6 - p * 1.6, 3.5, delta)
  })

  return <group ref={group}>{children}</group>
}
```

### 1.4 实战避坑：拆解双归零与竖屏上下分屏构图
- **GSAP `ScrollTrigger` 拆解类动效必写 `onLeave` + `onLeaveBack` 双归零**：当滚动区间用 `onUpdate` 驱动 `explodeProgress`（`0 → 1`）时，快速滚过章节或锚点跳回顶部可能跳过最后一帧回调，导致零件悬空卡在半拆解态。务必在 `ScrollTrigger` 配置中同时写明 `onLeave` 与 `onLeaveBack` 回调，将目标进度显式归零（或锁回期望状态）。
- **移动端 / 竖屏 3D 页面采用「上半屏透明紧凑控件 + 下半屏 3D 净空」**：在 `< md`（`< 768px`）或竖屏宽高比（`aspect < 0.85`）下，严禁给文案区加半透明灰雾/奶油底盒盖在居中 3D 主角上方（会让金属高光蒙灰且易裁切标题）。应改为顶部对齐 `items-start`、紧凑控件收在屏幕上半 `~38%` 透明区，并把 3D 相机/模型 `modelPos.y` 下移至下半屏净空重心，确保文案与拆解最高层零重叠。

---

## 2. 真实浏览器“美术总监 + 性能”双闭环验收 SOP

**没有亲眼看过真实渲染截图，不算完成交付。**

### Step 1：生产构建与本地预览验证
```bash
npm run build
```
启动开发或预览服务器（如 `npx vite preview --port 4173`），用 `browser` subagent 或 Chrome DevTools MCP 打开页面。

### Step 2：必拍 4 组审片视口
1. **桌面首屏（1440×900，scroll=0）**：检验首屏构图、视觉锚点、单行导航、文字可读性、3D/生图是否正常渲染无黑屏。
2. **桌面中段核心滚动节点（滚动至 35% 与 70%）**：检验 ScrollTrigger 编排、3D 机位/形态变化、图文层级是否始终保持高水准（不烂尾成普通三栏卡片）。
3. **桌面底部 Footer（滚动至 100%）**：检验收尾节奏与留白比例。
4. **移动端竖屏（390×844）**：检验无横向溢出（`scrollWidth <= innerWidth`）、标题不截断、3D 或降级图布局协调、按钮触控区 ≥ 44×44px。

### Step 3：美术总监挑刺清单（发现任何 1 项即修复再复查）
- [ ] **光影与色调一致性**：AI 生图、3D 模型高光、网页背景色板是否浑然一体，无明显贴纸硬边？
- [ ] **排版清晰度**：主标题、正文在图片或 3D 之上是否满足清晰可读（WCAG AA 对比度），无小字挤在一起？
- [ ] **去 AI 廉价味（含 2026 新套路）**：无多余装饰性小胶囊/假 `LIVE` 绿点/无意义 `01 02` 编号/滥用暖米陶土或紫绿霓虹/按钮强加 `→`/全站千篇一律卡片 `fade-up`？
- [ ] **Chanel 减法复查**：页面是否只有一个清晰的视觉主角？能否删掉至少 1 处无信息增量的装饰线条、标签或冗余动效？
- [ ] **交互真实反馈**：移动鼠标、滚动页面、点击切换选项/模式时，3D/Shader/动效是否有自然、跟手的反馈？

### Step 4：工程与性能红线检查
- [ ] **零报错**：Console 无 React Error / Three.js Shader Error / 404 资产加载失败。
- [ ] **包体与资源体量**：Hero 图 ≤ 350KB，`.glb` ≤ 3MB，首屏无未压缩 PNG。
- [ ] **丝滑度与降级**：开启 `prefers-reduced-motion` 后页面仍美观完整且不卡死；WebGL 不可用时静态兜底图正常显示。
- [ ] **无障碍底线**：所有按钮、导航、模式切换均可通过 `Tab` + `Enter/Space` 正常操作。

### 可选进阶：虚拟时钟 `33.333ms` 逐帧精拍 1080p 演示母带
在无独立 GPU 或软件 WebGL（SwiftShader）环境下，实时录屏往往帧率波动掉帧。若需产出高清晰度宣发/剪辑母带，可在 Playwright `page.add_init_script` 中覆写 `performance.now` / `Date.now` / `requestAnimationFrame` 实现可控虚拟时钟，按每帧固定 **`33.333ms`**（严格 30fps）步进并同步 Web Animations API 抓拍高清 JPEG 序列，再用 `ffmpeg` 编码为 `H.264 High / yuv420p / -crf 15 / -movflags +faststart` MP4，全程零掉帧且无 GPU 显存争抢。
