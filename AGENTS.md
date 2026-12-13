# Repository Guide (`enpg-website`)

Official website for the **Experimental Nuclear Physics Group (ENPG)**, Department of Physics, Tsinghua University (`https://haojie-thu.github.io/enpg-website/`).

Built with **React 18 + TypeScript + Vite + Tailwind CSS v4 + Three.js** (`HashRouter`, `base: './'`).

## Architecture & Content Maintenance (Data-Driven)

Most content updates only require editing files under `src/data/` or adding media under `public/`:

| What you want to change | Source of truth |
|---|---|
| Principal Investigator profile | `src/data/advisor.ts` |
| Group members, alumni & photos | `src/data/members.ts` (put photos in `public/photos/` and set `photo: './photos/xxx.jpg'`) |
| Publications list | `src/data/publications.ts` |
| CSHINE / CSHINE+ timeline | `src/data/timeline.ts` |
| CSHINE+ 3D subsystem specs | `src/data/cshineSubsystems.ts` |
| News & postdoc recruitment | `src/data/news.ts` |
| Knowledge base (textbooks, slides, frameworks) | `src/data/knowledge.ts` |
| Photo gallery | `src/data/gallery.ts` (put images in `public/gallery/`) |
| People cards & mobile modal | `src/components/people/{MemberCard,MemberModal}.tsx` |
| Shared Three.js helpers (edges cache, disposal, viewport/resize) | `src/components/three/threeUtils.ts` |
| Unified CSHINE+ 3D scene & `InstancedMesh` rig | `src/components/three/{CshineInteractiveScene.tsx,cshineGeometry.ts}` |
| Research Galaxy 3D map, config & UI panels | `src/components/ResearchGalaxyMap.tsx`, `src/components/three/{galaxyConfig,galaxyProcedural,GalaxyToolbar,GalaxyInspector}.*` |
| Other 3D scenes (CEE & MWDC) | `src/components/three/{CeeSpectrometerScene,Mwdc3DModel}.tsx` |
| Lazy viewport mounting for heavy 3D/canvas views | `src/components/LazyMount.tsx` |

## Development, Build & Deployment

```bash
npm install
npm run dev      # Local dev server
npm run build    # Type-check (tsc -b) + production bundle to dist/
npm run preview  # Preview dist/ locally
```

- **Automated Deployment (GitHub Actions)**: Pushing to `main` automatically triggers `.github/workflows/deploy.yml`, which runs `npm ci && npm run build`, adds `.nojekyll`, and force-pushes `dist/` to the `gh-pages` branch. **Do not manually push to `gh-pages` under normal circumstances** (only sync `gh-pages` manually if GitHub Actions is disabled or fails).
- **Portability**: Keep `base: './'` in `vite.config.ts` and `HashRouter` in `src/App.tsx` so `dist/` can be uploaded directly to a Tsinghua University web server root without code changes.

## Conventions & Rules

- **Bilingual (中文 / EN)**: All user-facing UI strings must support both Chinese and English via `useApp()` (`t(zh, en)` or `lang === 'zh' ? ... : ...`).
- **Theme support**: Always provide both light and dark Tailwind classes (`dark:...`) and sync Three.js scene backgrounds with `theme`.
- **Chinese member avatars**: When a member has no photo, display the given name (last 2 characters for 3+ character Chinese names, e.g. `罗子辰` -> `子辰`; full name for 1–2 character names).
- **3D / Canvas performance & lifecycle**:
  - Use shared helpers in `src/components/three/threeUtils.ts`: cache `EdgesGeometry` per `BufferGeometry`, observe `IntersectionObserver` + `ResizeObserver` + `document.visibilitychange`, and call `disposeObject3D(scene)` on unmount to prevent WebGL memory leaks.
  - Avoid per-frame allocations (`new THREE.Vector3()`, `new THREE.BufferGeometry()`, `flatMap()`, etc.) inside `requestAnimationFrame` loops or high-frequency pointer handlers.
  - Use `THREE.InstancedMesh` for repeated detector units (e.g. neutron wall blocks, PMTs, RCC sectors, HEGA crystals) to keep draw calls low on integrated GPUs.
  - Avoid blocking the main thread on mount with heavy synchronous procedural textures; use fast integer noise hashing and hydrate textures progressively (e.g. 1 per animation frame) so older CPUs never freeze.
  - Wrap heavy below-the-fold 3D views in `<LazyMount>` so WebGL contexts are created only when needed.
  - Respect `prefers-reduced-motion: reduce` for ambient animations.
- **Images**: Keep images in `public/` reasonably compressed (prefer < 250 KB for photos/gallery assets) and use `loading="lazy" decoding="async"` on below-the-fold images.
- **Git commits (Strict Rule)**: Commit every logical change separately — one feature, bug fix, optimization, or refactor per commit. Never bundle multiple unrelated changes into a single commit, so any individual change can be inspected or reverted cleanly.
