# AI 生图与视觉资产工厂规范（Visual Asset Pipeline）

AI 生图不是“随便画张酷炫背景塞进去”，而是要像商业摄影棚一样**批量产出风格锁定、构图服务于 UI 排版、可直接用于 2D 合成或 3D 贴图的生产级视觉资产**。

---

## 1. 可用生图通道优先级

1. **首选：内置 `image-generator` subagent**（零外部鉴权配置，支持生图与多轮精准修图，适合并行批量生产）。
2. **备选：`gemini-api image` CLI**（如环境已配置 `GEMINI_API_KEY`，支持 `--background transparent` 透明通道抠图、`--aspect-ratio`、`--image-size 2K` 与多图层拆分）。
3. **严禁**：凭空编造 `https://images.unsplash.com/...` 等未经验证的外部 URL，或把本地绝对路径写进前端代码。所有资产必须存入项目 `public/assets/` 或 `src/assets/` 并使用相对/静态路径引用。

---

## 2. 防止画风割裂：五段式“视觉圣经锁死”Prompt 模板

在同一个项目中，所有生图 Prompt 必须共用**相同的 `[Style Anchor]` 与 `[Lighting Lock]`**（从 Stage 1 的 Visual Bible 复制），只替换 `[Subject]` 与 `[Composition]`：

```text
[Subject & Material]: 具体主体与真实物理材质（如 brushed anodized titanium, matte ceramic, smoked glass）
[Composition & UI Negative Space]: 镜头景别、机位角度，并显式留出文字安全负空间（如 "subject positioned on lower-right third, clean dark negative space on upper-left for typography"）
[Lighting Lock]: 与 3D 场景完全一致的唯一主光与辅光（如 "soft key light from top-left 45°, subtle cool cyan rim light on right edge, studio softbox reflection"）
[Palette & Color Grade]: 严格对齐网页 CSS 色板（如 "deep obsidian #0B0D10 background, warm sand highlight #E5D5C0, single muted vermilion accent"）
[Camera & Clean Finish]: 镜头质感与去噪要求（如 "medium format studio photography, 85mm lens, ultra crisp micro-texture, no text, no watermark, no UI overlay"）
```

> **核心避坑**：
> - 生图里**绝不让生图模型画网页按钮或小字文案**（除非特意做艺术装置大字），一律写 `no text, no typography, no watermark, no UI elements`。
> - 若图上需要叠加标题，**在生图阶段就设计好低噪负空间**，比后期叠一层脏兮兮的黑半透明蒙版高级十倍。

---

## 3. 五类高杠杆前端视觉资产

| 资产类型 | 用途 | 关键 Prompt 要点 |
| :--- | :--- | :--- |
| **1. Hero 主视觉 / 3D 静态兜底图** | 首屏主图，或作为 Tier 2/3 3D 场景加载中与低端机降级图 | 16:9 横屏（桌面）或 4:5（移动），与 3D 首屏构图/机位保持一致，留足标题负空间 |
| **2. 前景主体图（去背层叠）** | 制造“巨型标题穿过主体背后”的 Z-index 纵深视差 | 明确主体与纯色干净背景强对比（或用 `--background transparent`），便于无锯齿抠图 |
| **3. 无缝 PBR 纹理贴图** | 贴在 Three.js / Sculta（经 `uv(unwrap)` 展开）3D 模型表面或作为 CSS 微妙背景肌理 | `seamless tileable texture, top-down orthographic view, flat even lighting, no perspective distortion, no vignette`（平视正交、无暗角、可平铺） |
| **4. 工程三视图蓝图 SVG（Sculta 同源直出）** | 与 3D 舞台呼应的硬核工业设计/规格区描边动效 | 用 `sculta eval --scene --draw public/assets/blueprint.svg` 直接从 3D 模型源码生成，严禁手画失真假蓝图 |
| **5. 环境氛围光斑 / 渐变底纹** | 作为轻量背景或 Shader 采样纹理 | 高级胶片渐变、抽象流体玻璃折射、细腻微粒肌理 |
| **6. 深度图 / 位移图（配合 2.5D Shader）** | 驱动 Three.js 鼠标视差与立体浮雕光照 | 灰度高度图或基于主图用脚本做平滑边缘亮度/深度映射 |

---

## 4. 本机后处理与压缩管线（ImageMagick / Python）

生图产出的原图往往是 1–5MB 的 PNG。入库 `public/assets/` 前**必须**做分辨率缩放与 WebP 压缩。

### 4.1 批量转 WebP + 控制宽度（使用 `magick` / ImageMagick）
```bash
# Hero 大图：限制宽 1920px，质量 84，目标 ≤ 350KB
magick raw_hero.png -resize "1920x>" -strip -quality 84 public/assets/hero.webp

# 移动端 Hero 竖图或卡片图：限制宽 960px，质量 82，目标 ≤ 120KB
magick raw_card.png -resize "960x>" -strip -quality 82 public/assets/card-01.webp

# 3D 材质贴图：强制 2 的幂次尺寸（1024x1024），确保 GPU mipmap 与重复平铺零锯齿
magick raw_tex.png -resize 1024x1024^ -gravity center -extent 1024x1024 -strip -quality 85 public/assets/textures/stone-albedo.webp
```

### 4.2 从 Albedo 纹理快速派生 Roughness / Bump 贴图（零额外生图成本）
当需要让 3D 模型表面有真实凹凸质感时，可直接用 ImageMagick 从漫反射贴图派生高反差灰度凹凸/粗糙度贴图：
```bash
# 派生 Bump（凹凸）贴图
magick public/assets/textures/stone-albedo.webp -colorspace Gray -contrast-stretch 2%x2% -blur 0x0.6 public/assets/textures/stone-bump.webp

# 派生 Roughness（粗糙度）贴图（高光区变暗=更光滑，凹槽变亮=更粗糙）
magick public/assets/textures/stone-albedo.webp -colorspace Gray -negate -level 25%,85% public/assets/textures/stone-roughness.webp
```

### 4.3 检验资产清单（上线前必查）
```bash
ls -lh public/assets/ public/assets/textures/ 2>/dev/null
```
- 确认每张 Hero 图 ≤ 350KB、普通配图 ≤ 120KB、单张 3D 贴图 ≤ 250KB。
- 确认前端 `<img>` 标签全部标明 `width` / `height` 或 `aspect-*` 容器防 CLS 布局抖动，首屏 Hero 图加 `fetchPriority="high"`，折叠区以下图片加 `loading="lazy" decoding="async"`。
