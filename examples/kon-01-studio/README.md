# KŌN-01 Studio

A desktop precision audio controller 3D web showcase built end-to-end with the [`multimodal-frontend`](../../skills/multimodal-frontend/SKILL.md) agent skill.

## Highlights

- **Same-source Sculta CAD pipeline** (`models/kon01.sculta` → `public/models/kon01.glb` + `public/assets/blueprint.svg`):
  - `208 KB` watertight GLB (`5,726` faces, `2,929` vertices, `WT=ok`, `NM=0`, `B=0`)
  - `9` independently controllable parts (`chassis`, `base_plate`, `screen_glass`, `main_dial`, `dial_indicator`, `key_1`–`key_4`) + `24` instanced side-grille fins sharing `1` prototype
  - `1200 × 900` orthogonal 3-view + isometric 3/4 blueprint SVG emitted from the exact same parametric source
- **PBR & Fallback WebP Assets** (`public/assets/`):
  - `hero-fallback.webp` (`55 KB`, `1344 × 756`) for loading & WebGL fallback
  - `metal-albedo.webp`, `metal-bump.webp`, `metal-roughness.webp`, `stone-surface.webp` (`1024 × 1024`)
- **Zero-rerender R3F + Lenis + GSAP + Zustand choreography**:
  - Scroll-driven coaxial exploded view with `onLeave` + `onLeaveBack` dual resets
  - Live finish switcher (`titanium`, `obsidian`, `silver`) and synchronized analog gain dial (`0–100 dB`)
  - Portrait/mobile split-screen layout: transparent compact controls in the upper region, unobstructed 3D hero below
  - Dynamic dual-layer procedural radial ground shadows (no clipped `ContactShadows` rectangle artifacts)

## Run Locally

```bash
npm ci
npm run dev
```

## Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Regenerating the 3D Assets (Optional)

Requires [`sculta`](https://github.com/wrong-nebula/sculta) (`0.4.7+`):

```bash
sculta eval \
  --scene \
  --smooth 35 \
  --strict \
  --critique \
  --out public/models/kon01.glb \
  --draw public/assets/blueprint.svg \
  models/kon01.sculta
```
