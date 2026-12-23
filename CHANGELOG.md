# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-23

### Added
- **`skills/multimodal-frontend`**: Complete AI agent skill for multimodal creative frontend engineering (`SKILL.md` + 4 modular reference guides):
  - `oss-stack-matrix.md` — Best-in-class OSS stack selection matrix (R3F, Drei, Sculta, Lenis, GSAP, Motion, Zustand, Tailwind v4) with version alignment & pitfall notes.
  - `visual-asset-pipeline.md` — Visual Bible–locked 5-part image generation prompt template, WebP compression, and derived bump/roughness PBR texture recipes.
  - `3d-modeling-pipeline.md` — 4-track 3D routing (Sculta parametric CAD, R3F procedural shaders, AI 2.5D depth parallax, external GLB optimization), studio `<Lightformer>` lighting, and dynamic ground-shadow guidance.
  - `choreography-and-qa.md` — Zero-rerender `Lenis + GSAP ScrollTrigger + Zustand + R3F` bridge, `onLeave` + `onLeaveBack` reset guard, portrait/mobile split-screen composition, browser visual QA SOP, and optional `33.333ms` virtual-clock 1080p capture guide.
- **`examples/kon-01-studio`**: Complete runnable KŌN-01 desktop precision audio controller showcase built end-to-end with the skill:
  - Parametric Sculta source (`models/kon01.sculta`) generating a 208 KB watertight 9-part GLB (`5,726` faces, `24` instanced grille fins, `WT=ok`, `NM=0`, `B=0`) and same-source `1200×900` orthogonal blueprint SVG.
  - WebP PBR texture set (`metal-albedo.webp`, `metal-bump.webp`, `metal-roughness.webp`, `stone-surface.webp`) and static fallback (`hero-fallback.webp`).
  - Interactive React 19 + R3F + Lenis + GSAP ScrollTrigger experience featuring coaxial exploded view, live finish switching (`titanium` / `obsidian` / `silver`), synchronized analog gain dial (`0–100 dB`), zoomable blueprint viewer, and split-screen portrait/mobile layout.
- **Showcase gallery** in `docs/showcase/` with real rendered screenshots (`hero.jpg`, `exploded.jpg`, `craft.jpg`, `blueprint.jpg`, `mobile.jpg`).
- Bilingual documentation (`README.md` and `README.zh-CN.md`).
