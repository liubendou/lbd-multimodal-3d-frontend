<div align="center">

# lbd-multimodal-3d-frontend

**AI Agent Skill & Complete 3D Showcase uniting AI imagery, parametric Sculta / Three.js 3D modeling, and top-tier OSS motion (`R3F`, `GSAP`, `Lenis`, `Zustand`) under one Visual Bible.**

[English](./README.md) · [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-16181A.svg)](./LICENSE)
[![Skill Ready](https://img.shields.io/badge/Agent_Skill-multimodal--frontend-D84A1B.svg)](./skills/multimodal-frontend/SKILL.md)
[![Three.js / R3F](https://img.shields.io/badge/React_19_+_R3F-9.x-16181A.svg)](./examples/kon-01-studio)
[![Sculta](https://img.shields.io/badge/3D_Model-208KB_Watertight_GLB-52575C.svg)](./examples/kon-01-studio/models/kon01.sculta)

<br />

<img src="./docs/showcase/hero.jpg" alt="KŌN-01 Hero — Cool architectural titanium aluminum audio controller with radial-brushed brass dial" width="100%" />

</div>

---

## Why This Exists

Most AI-generated frontends get stuck at flat HTML/CSS boxes with generic gradients, mismatched stock images, or heavy, plastic-looking 3D demos.

**`multimodal-frontend`** gives your coding agent (Claude Code, Cursor, Codex, Antigravity, etc.) a **director-grade 5-stage production pipeline**:

```text
Visual Bible (Stage 1)
   ├── Locked Palette · Key Light Direction · Typography · 3 Quantized Dials
   ▼
Stack Selection (Stage 2)        ──► One best-in-class OSS library per concern
   ▼
Multimodal Asset Factory (Stage 3)
   ├── 3A. AI Imagery / PBR Maps ──► WebP albedo, derived bump & roughness, static fallback
   └── 3B. 4-Track 3D Pipeline   ──► Sculta parametric CAD (.glb + blueprint.svg) / R3F Shader / 2.5D / gltf-transform
   ▼
Zero-Rerender Choreography (Stage 4)
   └── Lenis + GSAP ScrollTrigger + Zustand + R3F useFrame damping
   ▼
Visual & Performance QA (Stage 5)
   └── Multi-viewport real-browser review (1440×900 & 390×844) + Chanel subtraction pass
```

---

## Showcase: KŌN-01 Studio (Built End-to-End With This Skill)

Every frame below is a real browser capture of [`examples/kon-01-studio`](./examples/kon-01-studio), running on a **208 KB watertight GLB** generated in `65.76ms` on CPU via [`sculta`](https://github.com/wrong-nebula/sculta), paired with its **same-source `1200×900` orthogonal blueprint SVG** and **WebP PBR textures**.

| Hero & Radial-Brushed Brass | Coaxial Exploded View (Scroll-Driven) |
| :---: | :---: |
| <img src="./docs/showcase/hero.jpg" alt="KŌN-01 Hero" width="100%" /> | <img src="./docs/showcase/exploded.jpg" alt="KŌN-01 Exploded Architecture" width="100%" /> |
| **Live Finish & Synchronized Gain Dial** | **Same-Source Sculta Engineering Blueprint** |
| <img src="./docs/showcase/craft.jpg" alt="KŌN-01 Tactile Craft Console" width="100%" /> | <img src="./docs/showcase/blueprint.jpg" alt="KŌN-01 Blueprint SVG 1.6x Zoom" width="100%" /> |

<details>
<summary><b>Mobile / Portrait Capture (390×844 @2×)</b></summary>
<br />
<p align="center">
  <img src="./docs/showcase/mobile.jpg" alt="KŌN-01 Mobile Hero 390x844" width="320" />
</p>
</details>

### Verified KŌN-01 Asset & Build Metrics

| Asset / Check | Metric (Measured) | Source |
| :--- | :--- | :--- |
| Parametric source | `kon01.sculta` · **`65.76ms`** CPU eval · `9` parts · `24` instanced fins (`1` prototype) | `sculta eval --scene --smooth 35 --strict --critique` |
| Production GLB | `public/models/kon01.glb` · **`208 KB`** · `5,726` faces / `2,929` verts · **`WT=ok`** · `NM=0` · `B=0` | `sculta inspect` |
| Physical footprint | `140.000 × 88.000 × 31.400 mm` | `sculta eval` / `blueprint.svg` |
| Engineering blueprint | `public/assets/blueprint.svg` · **`1200 × 900`** orthogonal 3-view + isometric 3/4 | Same-source `sculta --draw` |
| WebP hero fallback | `hero-fallback.webp` · **`55 KB`** (`1344 × 756`) | `magick identify` |
| WebP PBR & ground maps | `metal-albedo` (`116 KB`) · `metal-bump` (`93 KB`) · `metal-roughness` (`74 KB`) · `stone-surface` (`23 KB`), all `1024 × 1024` | `magick identify` |
| TypeScript & Vite build | `npx tsc -p tsconfig.app.json --noEmit && npm run build` — **0 errors** | Verified before release |

---

## Install the Skill

### Option 1: One-Command Install (`skills` CLI)

```bash
npx skills add liubendou/lbd-multimodal-3d-frontend
```

### Option 2: Manual Copy

Clone this repo and copy `skills/multimodal-frontend/` into your agent's skills directory:

```bash
git clone https://github.com/liubendou/lbd-multimodal-3d-frontend.git
cp -r lbd-multimodal-3d-frontend/skills/multimodal-frontend ~/.claude/skills/
```

Compatible with common agent skill paths such as `~/.claude/skills/`, `~/.cursor/skills/`, `~/.codex/skills/`, or `~/.gemini/config/skills/`.

---

## What's Inside the Skill (`skills/multimodal-frontend/`)

| File | Purpose |
| :--- | :--- |
| [`SKILL.md`](./skills/multimodal-frontend/SKILL.md) | 4-tier routing (`Tier 0–3`), 3 design dials (`Variance / Motion / Density`), 5-stage director pipeline, and 6 anti-slop / performance guardrails |
| [`references/oss-stack-matrix.md`](./skills/multimodal-frontend/references/oss-stack-matrix.md) | Best-in-class OSS stack matrix (`three`, `R3F`, `drei`, `postprocessing`, `sculta`, `lenis`, `gsap`, `motion`, `zustand`, `tailwindcss v4`), font pairings, install commands, and React 19 / SSR / ScrollTrigger gotchas |
| [`references/visual-asset-pipeline.md`](./skills/multimodal-frontend/references/visual-asset-pipeline.md) | 5-part Visual Bible–locked prompt template, WebP optimization rules (`Hero ≤ 350 KB`), and ImageMagick PBR bump/roughness derivation |
| [`references/3d-modeling-pipeline.md`](./skills/multimodal-frontend/references/3d-modeling-pipeline.md) | 4-track 3D routing, Sculta parametric recipes (`unwrap`, `radial tangents`, `vcolor AO`, `inst()`), `<Environment frames={1}>` + `<Lightformer>` studio lighting, and dual-layer radial ground shadow guidance for dynamic models |
| [`references/choreography-and-qa.md`](./skills/multimodal-frontend/references/choreography-and-qa.md) | Zero-rerender `Lenis + GSAP ScrollTrigger + Zustand + R3F` pattern, `onLeave` + `onLeaveBack` reset guard, portrait/mobile split-screen layout rules, multi-viewport visual QA SOP, and optional `33.333ms` virtual-clock 1080p capture workflow |

---

## Run the KŌN-01 Showcase Locally

```bash
cd examples/kon-01-studio
npm ci
npm run dev
```

Or run the full type-check and production build:

```bash
cd examples/kon-01-studio
npm run typecheck
npm run build
npm run preview
```

### Runtime Stack (`examples/kon-01-studio/package.json`)

- **UI & Build**: React `19.3`, Vite `8.4`, TypeScript `7.1`, Tailwind CSS `4.3`, `lucide-react`
- **3D Engine**: Three.js `0.187`, `@react-three/fiber` `9.8`, `@react-three/drei` `10.7`, `@react-three/postprocessing` `3.2`
- **Motion & State**: GSAP `3.15` (`ScrollTrigger`), Lenis `1.3`, Zustand `5.1`

---

## Traditional Vibe Coding vs. This Skill

| Dimension | Generic AI Frontend | `multimodal-frontend` Pipeline |
| :--- | :--- | :--- |
| Visual direction | Ad-hoc palette & clichéd defaults (warm cream/terracotta or neon purple/green) | Two-pass **Visual Bible** locking palette, single key light, typography, and 3 quantized dials |
| 3D geometry | Unoptimized blobs or primitive boxes with no UVs or lighting | **4-track routing**; Sculta parametric CAD delivers watertight, multi-part, UV-unwrapped GLBs with radial tangents |
| Blueprints / diagrams | Hand-drawn approximations out of sync with 3D | **Same-source SVG blueprints** emitted directly from the 3D model definition |
| Shadows & performance | Heavy real-time shadow maps, clipped `ContactShadows`, `setState` in `useFrame` | Baked `<Environment frames={1}>`, dual-layer procedural radial shadows, zero-rerender `ref` / `Zustand` bridge |
| Scroll & mobile UX | Stuck mid-animation on fast scroll; opaque gray cards hiding 3D on phones | `onLeave` + `onLeaveBack` dual resets; transparent top controls + clean lower 3D viewport on portrait screens |

---

## Repository Structure

```text
lbd-multimodal-3d-frontend/
├── README.md
├── README.zh-CN.md
├── LICENSE
├── CHANGELOG.md
├── docs/
│   └── showcase/                # Real rendered screenshots (hero, exploded, craft, blueprint, mobile)
├── skills/
│   └── multimodal-frontend/     # Installable AI agent skill + 4 modular reference docs
│       ├── SKILL.md
│       └── references/
└── examples/
    └── kon-01-studio/           # Complete runnable React 19 + R3F + Sculta showcase
```

---

## Acknowledgments & License

- Built on top of awesome open-source projects including [Sculta](https://github.com/wrong-nebula/sculta), [Three.js](https://threejs.org/), [React Three Fiber](https://docs.pmnd.rs/react-three-fiber), [Drei](https://github.com/pmndrs/drei), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/), and [Zustand](https://github.com/pmndrs/zustand).
- Released under the [MIT License](./LICENSE) © 2026 [liubendou](https://github.com/liubendou).
