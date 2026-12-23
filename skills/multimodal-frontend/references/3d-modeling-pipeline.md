# 3D 建模、棚拍布光与渲染管线（3D Modeling Pipeline）

让前端拥有电影级 3D 空间感的关键，不在于“一定要手搓 50 万面的电影资产”，而在于**选对 3D 资产轨道 + 棚拍级布光材质 + 极致的实时性能优化**。

---

## 1. 四条 3D 资产生产轨道（按题材精准路由，发挥各自最强项）

### Track A：Sculta 精准参数化建模（硬表面 / 工业硬件 / 机械 / 建筑 / 标志物首选）
推荐使用纯 Rust 无头 AI 3D 引擎 **`sculta`（0.4.7+）**，毫秒级纯 CPU 建模（零 GPU 显存占用），直接把 AI 前端 3D 建模拉到工业设计级：
- **适用题材**：硬件产品（耳机/相机/终端/芯片封装/音箱）、精密机械装置、建筑/空间体块、倒角几何雕塑、立体字（`text3d`）、带孔槽/螺纹/齿轮/曲面放样（`loft`/`sweep`/`bezier`/`nurbs`）的硬表面模型。
- **不适用边界**：写实人物、毛发、生物有机自由雕刻、骨骼动画（此类自动转 Track C 或 Track D）。
- **核心杀手锏（专配前端 R3F 的 5 大王牌特性）**：
  1. **一次建模，三端资产同源**：一条命令同时产出水密 `.glb` + 4 视图自审 `preview.png` + **精确三视图正交工程蓝图 `blueprint.svg`**（可直接放进页面做 GSAP 描边动画，与 3D 舞台 100% 尺寸对齐！）。
  2. **多部件分组 + 精准铰链枢轴（Exploded View & 交互开合）**：使用 `group("chassis/lid")` + `pivot("base"|"center"|(x,y,z))` + `--scene` 导出时，每个零件不仅独立成 glTF Node，还能直接锁死旋转铰链轴（如屏幕开合轴、镜头旋钮中心），前端 R3F 零数学偏移直接旋转/爆炸拆解。
  3. **一键 LSCM UV 展开 + 径向车削切线**：`unwrap(angle=45, margin=0.01)` 自动展开 UV 并输出 MikkTSpace `TANGENT`（直接贴 AI 生成的 PBR 纹理）；旋转对称金属件加 `tangents(mode="radial", axis=z)` 可在 Three.js 中呈现真实的**车削拉丝各向异性高光**。
  4. **零贴图顶点烘焙 AO + 贴花锚点 + 自动 LOD**：`vcolor(ao=0.35)` 直接把底部/缝隙环境光遮蔽烘焙到 glTF `COLOR_0`（零纹理开销增厚立体感）；`decal_anchor("logo", ...)` 把曲面铭牌贴花坐标写入 glTF `extras`；`decimate(ratio=0.5)` 保水密自动减面。
  5. **硬性防错质检**：`--strict --critique` 自动拦截非流形破洞、近似布尔退化、零件穿模（`INTERSECTING`）与悬空细缝（`NEAR_GAP`）。

#### Sculta 建模黄金纪律（借鉴 `wrong-nebula/sculta` 官方 Skill 避坑）
1. **1–2 次批处理成稿**：把共享尺寸写成顶层标量，重复计算用 `def f(a=1) = expr` 宏与列表推导 `[... for i in range(n)]`；辅助布尔切割体一律加 `_` 前缀（`_hole = ...`），避免混入 `--scene` 导出。
2. **防布尔退化三铁律**：
   - 穿孔切割体必须**明显厚于目标板件**（如板厚 0.4，钻孔柱高取 1.0），绝不刚好齐平导致共面误差。
   - `add()` 拼接两实体时保持 **`0.02` 微量重叠**（或用 `on(base)` / `align_z0` 精准贴合）。
   - **先 `bevel()` 倒角，再 `shell()` 抽壳**（顺序反了易出非流形）；复杂曲面抽壳优先用 `solidify(t)`。
3. **海量重复件必须用 `inst()`**：超过 32–64 个重复格栅/散热孔/按键，禁止用 `array()`/`radial()` 做 CSG 布尔并集（硬限 64 个重叠并集 / 256 拷贝），改用 `inst(proto, at=[...], group="...")` 共享 1 个 glTF Mesh 原型（O(1) 显存 + 极低 Draw Call）。
4. **语法速查防幻觉**：`#` 注释（`//` 是整除，不支持 `/* */`）；Z-up 默认单位米（毫米零件首行写 `units("mm")`）；不确定高级语法时先跑 `sculta spec --topic deform|curves|uv|remesh|scene`。

#### Sculta 前端多部件配方示例（硬件音频终端，含 UV/材质/独立枢轴）
```sculta
# models/deck.sculta
units("mm")
w = 120
d = 76
h = 18

_screen_cut = box(64, 42, 6, at=(-16, 4, h - 1.5))
chassis = box(w, d, h, z0=0)
  | bevel(vertical, 8, segs=4)
  | bevel(top_rim, 1.5, segs=3)
  | cut(_screen_cut)
  | unwrap(angle=45, margin=0.01)
  | vcolor(ao=0.25)
  | mat("anodized_alu", color=(0.78, 0.80, 0.84), metallic=0.88, roughness=0.26)
  | pivot("center")

dial = cyl(16, 10, segs=64, at=(34, 4, h + 5))
  | bevel(top_rim, 1.2, segs=3)
  | tangents(mode="radial", origin=(34, 4, h), axis=z)
  | mat("knurled_brass", color=(0.82, 0.67, 0.32), metallic=0.92, roughness=0.22)
  | pivot((34, 4, h))

glass = box(63.4, 41.4, 1.4, at=(-16, 4, h - 1.0))
  | mat("smoked_glass", color=(0.06, 0.08, 0.11), metallic=0.0, roughness=0.06, transmission=0.65)
  | pivot("center")
```

#### Sculta 一键出图自审 + 三端同源导出命令
```bash
# 严格校验 + 导出多部件 GLB + 4 视图自审 PNG + 工程三视图 SVG
sculta eval \
  --scene \
  --smooth 35 \
  --strict \
  --critique \
  --out raw_hero.glb \
  --render /tmp/sculta_preview.png \
  --draw public/assets/blueprint.svg \
  --view quad --size 1024 \
  models/deck.sculta
```
- **闭环自审**：立刻用 `read_file` 查看 `/tmp/sculta_preview.png` 核验比例、倒角与轮廓剪影；若 `--critique` 报 `INTERSECTING` 或 `NEAR_GAP`，当场调参数重跑（2–10ms 极速迭代）。
- **入库检查**：用 `sculta inspect raw_hero.glb` 核对最终尺寸与流形状态；大体积模型经 Track D 的 `gltf-transform` 压缩至 `< 1MB` 后用 `gltfjsx --types` 生成强类型 R3F 拆解组件。

### Track B：R3F 程序化 3D 雕塑 + 物理材质 + Shader（抽象艺术 / 流体 / 光学玻璃 / 粒子场）
最适合 AI 概念视觉、声波/数据流、液态金属/玻璃、动态能量场等非刚性几何：
- **几何构建**：用 `Three.js` 参数化几何体组合——`ExtrudeGeometry`、`LatheGeometry`、`TubeGeometry`、`InstancedMesh`（数千个悬浮阵列方块/胶囊，仅 1 次 Draw Call！）。
- **顶级物理材质**：
  - 液态玻璃 / 光学透镜：`drei` 的 `<MeshTransmissionMaterial backside samples={6} thickness={1.2} chromaticAberration={0.04} roughness={0.08} />`。
  - 拉丝金属 / 阳极氧化铝：`meshPhysicalMaterial`（`metalness={0.88}` + `roughness={0.22}` + `clearcoat={0.4}` + AI 生成的 `roughnessMap` / `bumpMap`）。
  - 动态流体 / 能量场：自定义顶点+片元 `ShaderMaterial`（Simplex/Curl Noise 扰动 + Fresnel 菲涅尔边缘发光）。

### Track C：AI 生图 + 2.5D 深度视差/光影平面（写实人物 / 复杂室内 / 奇幻场景）
当需求是**极其写实的人物、复杂室内建筑、奇幻生物**，手写几何与 CAD 都难以表达且无现成高精 3D 模型时：
- 用 `image-generator` 生成极高审美的棚拍主图（Albedo），再用脚本或二轮提示生成对应的灰度深度图（近白远黑）。
- 在 Three.js 平面中使用自定义 Fragment Shader：
  - 根据鼠标 `uPointer` 与深度图值 `depth` 偏移 UV（`uv + uPointer * depth * 0.035`），产生真实立体视差。
  - 叠加跟随鼠标的微弱高光扫射或景深雾化，视觉上是 3D 电影质感，GPU 开销极低（恒定 60 FPS）。

### Track D：外部 AI 3D 模型 / Blender / 用户提供 `.glb`（有机角色雕塑 / Tripo / Meshy / Hunyuan3D）
拿到原始 `.glb`（或 Sculta 产出的较大 `.glb`）后**绝对禁止未经压缩直接放进前端**，统一执行瘦身与组件化流水线：
```bash
# 1. 查看模型面数、贴图体积与节点结构（也可使用 sculta inspect）
npx @gltf-transform/cli inspect raw.glb

# 2. 自动化简 + Draco 几何压缩 + WebP 纹理压缩（通常缩小 85%-95%）
npx @gltf-transform/cli optimize raw.glb public/models/hero.glb \
  --compress draco \
  --texture-compress webp \
  --texture-size 1024

# 3. 自动生成强类型 R3F 组件（自动预加载 + 拆分可控网格节点）
npx gltfjsx public/models/hero.glb --types --output src/components/three/HeroModel.tsx
```
- **目标红线**：单 `.glb` 压缩后 **≤ 3MB**（理想 < 1MB），总三角面 **≤ 80k**，Draw Calls **≤ 30**。

---

## 2. 决定“高级感 vs 塑料感”的棚拍布光配方

90% 的前端 3D 丑得像 2005 年网游，原因只有两个：**没配环境贴图（IBL）** 和 **乱打高饱和彩灯**。

直接采用零外部 HDRI 文件依赖的 **R3F `<Environment>` + `<Lightformer>` 虚拟摄影棚配方**：

```tsx
import { Environment, Lightformer, ContactShadows } from '@react-three/drei'

export function StudioLighting() {
  return (
    <>
      {/* 与 Visual Bible 锁定的唯一主光方向一致 */}
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#fff7ed" />
      <ambientLight intensity={0.25} />

      {/* 虚拟摄影棚柔光箱：让金属/玻璃出现电影级高光反射条 */}
      <Environment resolution={256} frames={1}>
        {/* 顶置主柔光箱 */}
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 4, 1]}
          color="#ffffff"
        />
        {/* 左侧暖调主补光 */}
        <Lightformer
          form="circle"
          intensity={1.6}
          position={[-6, 2, 4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={5}
          color="#fde68a"
        />
        {/* 右后冷色轮廓光（勾勒立体边缘） */}
        <Lightformer
          form="ring"
          intensity={1.8}
          position={[6, 1, -4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={6}
          color="#7dd3fc"
        />
      </Environment>

      {/* 极轻量地面接触阴影（比实时阴影贴图省 80% GPU） */}
      <ContactShadows
        position={[0, -1.6, 0]}
        opacity={0.45}
        scale={10}
        blur={2.2}
        far={4}
        frames={1} // 静态物体只烘焙 1 帧！
      />
    </>
  )
}
```
> **关键技巧**：`<Environment frames={1}>` 和 `<ContactShadows frames={1}>` 意味着只渲染烘焙一次静态反射与阴影，每帧零额外开销！
>
> **实战避坑（动态 3D 主角阴影）**：切勿将 `<ContactShadows>` 挂载在会随滚动/交互旋转或位移的父 `<group>` 内——正交投影阴影盒跟随倾斜/平移会导致地面出现**硬边矩形裁剪阴影**，若改用每帧重烘焙还会引发 GPU `ReadPixels` 停顿。对动态旋转、拆解或跨区移动的 3D 主角，优先改用**双层程序化径向渐变椭圆贴地影**（宽外层环境柔和影 + 窄内层接触暗影，基于 CanvasTexture 径向衰减 + 固定世界地面平面），做到零硬边、零 `ReadPixels` stall、零几何偏离。

---

## 3. 克制的后处理与色彩管理

- Canvas 默认开启 ACES 电影级色调映射：
  ```tsx
  <Canvas
    dpr={[1, 1.75]}
    gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
    camera={{ position: [0, 0, 6], fov: 38 }}
  >
  ```
- 若使用 `@react-three/postprocessing`：
  - `multisampling={0}` 或 `4`（低端机关闭 MSAA）。
  - `<Bloom mipmapBlur luminanceThreshold={0.95} intensity={0.35} />`：仅让真正自发光高光溢出，**绝不糊掉画面锐度**。
  - 可选叠加极轻微 `<Noise opacity={0.025} />` 消除渐变色带（Color Banding），瞬间增加胶片高级感。

---

## 4. 性能预算、降级与显存安全

1. **离屏自动休眠**：当 3D 容器滚出视口时，利用 `IntersectionObserver` 切换 `frameloop={inView ? 'always' : 'never'}`（或纯交互场景直接用 `frameloop="demand"` + `invalidate()`）。
2. **资源释放**：动态创建的 `Geometry` / `Material` / `Texture` 在 `useEffect` 清理函数中显式 `.dispose()`。
3. **优雅降级闭环**：
   - 检测 WebGL 可用性、弱性能移动设备及 `window.matchMedia('(prefers-reduced-motion: reduce)')`。
   - 降级或加载期间直接展示 **Stage 3A 由 AI 生成的同机位高清 `.webp` 主视觉图**，做到“加载前像照片，加载后照片活了过来”。
4. **WebGL 上下文丢失保护**：监听 `canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); setFallback(true); })`，防止页面直接白屏黑框。
