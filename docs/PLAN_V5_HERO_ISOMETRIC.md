# Kitsy Hero Redesign Plan (V5) — Interactive Isometric 5-Layer Stack Hero

> **Target File**: `src/pages/HomePage.tsx` + new component `src/components/home/InteractiveStackHero.tsx`
> **Execution Order**: Run right after V4 (`docs/PLAN_V4_REBRAND_KITSY_OSS.md`) completes.
> **Goal**: Replace the tall split Hero section in `HomePage.tsx` with a compact, high-craft **Dicoding-inspired Interactive Layered Stack Hero** featuring an auto-playing, clickable 5-layer isometric stack visualization with smooth GSAP transitions.

---

## Layout Structure (Above the Fold — Compact & Balanced)

### 1. Top Hero Header (2-Column Split above the Interactive Card)
- Subtle top-left eyebrow pill: `● Kitsy · {moduleCount} modules · 10 stacks`
- **Left (`lg:col-span-7`)**: Large crisp 2–3 line `<h1>` (`text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]`):
  > *Production Foundations You Own, Across Every Stack.*
- **Right (`lg:col-span-5`)**: Concise 2–3 line subtitle explaining Kitsy + two side-by-side CTA buttons:
  - Primary CTA: `Start scaffolding` -> `/studio/starter`
  - Secondary CTA: `Browse modules` -> `/modules`

### 2. Center Interactive Layered-Stack Card (`InteractiveStackHero.tsx`)
Single full-width bordered card (`rounded-2xl border border-border bg-surface-subtle/60 p-4 sm:p-6`, bounded height ~`420px–460px` on desktop so it fits cleanly above the fold without stretching):

#### Left Panel (`lg:w-[38%]`, flex-col justify-between):
- **Dynamic Header** (updates smoothly when active layer changes):
  - Layer title (`text-base font-semibold`) + 1–2 line description (`text-xs sm:text-[13px] text-muted-foreground`).
- **5 Clickable Layer Step Buttons** (vertical list, bottom-to-top or top-to-bottom mapped 1:1 to the 5 isometric layers):
  1. `Design Tokens` — *Shadows, buttons & breakpoints* (`/studio/tokens`)
  2. `UI Primitives` — *Components & charts* (`/modules?category=components`)
  3. `Layouts & Routes` — *App shells & route list* (`/studio/starter`)
  4. `Auth & RBAC` — *Google OAuth & role guards* (`/studio/rbac`)
  5. `Multi-Stack Output` — *10 frameworks, zero lock-in* (`/modules`)
- Each step button displays:
  - Left circular indicator: muted circle when inactive; glowing cyan/sky orb (`radial-gradient` + subtle ring) when active.
  - Bold title on the left + subtle short tag on the right when active (matching the Dicoding reference).
  - Subtle progress bar along the bottom edge of the active pill when auto-playing.
- **Footer Controls Row**:
  - Left: Compact outline link button (`Open {activeLayer.ctaLabel}` -> navigates to that layer's route).
  - Right: Circular **Play / Pause (`Pause` / `Play` icon)** toggle button (`aria-label="Pause animation"` / `"Play animation"`) controlling the auto-cycle timer (~4.2s per layer). Clicking any step button selects that layer immediately and resets the interval.

#### Right Panel (`lg:w-[62%]`, Interactive 3D Isometric 5-Layer Stack with **Three.js**):
- **Install**: `npm install three` and `npm install -D @types/three`.
- Create a dedicated Three.js canvas component (`src/components/home/StackCanvas3D.tsx`) mounted inside a clean bordered dark/light-aware stage (`rounded-xl border border-border bg-background/80 relative overflow-hidden min-h-[340px] sm:min-h-[380px]`):
  - **Orthographic Isometric Camera** looking at a vertical stack of **5 rounded-square 3D slabs** (built with `THREE.ExtrudeGeometry` from a rounded-rect `THREE.Shape`, plus `EdgesGeometry` / glowing border rim + subtle `THREE.Points` dot-matrix grid on the top face of each slab + subtle vertical corner guide lines).
  - **Interactive 3D Raycasting**: Hovering a layer changes cursor to `pointer` and gently tilts/highlights; clicking any 3D slab directly selects that layer! Subtle pointer-parallax camera/group tilt (`±3°`) on mouse move for tactile depth.
  - **GSAP + Three.js Animation**:
    - Inactive slabs: translucent matte/wireframe glass (`opacity ~0.18–0.3`), muted edge color, gently spaced vertically.
    - Active slab: GSAP smoothly animates its `position.y` lift, `scale`, emissive/border glow (`#38bdf8` / `#0ea5e9` cyan-blue in dark mode; crisp `#0284c7` in light mode), and dot-matrix brightness, plus a gentle breathing hover loop (when not reduced-motion).
    - Syncs colors cleanly whenever the user switches Light/Dark theme.
  - **Floating HTML Overlay Callouts** positioned cleanly around the 3D canvas (fading/sliding in via GSAP on layer switch):
    - Left callout card: Colored status dot + layer tag + concise realistic snippet/task (e.g. for *Layouts & Routes*: `routeList.ts — Single source of truth for paths, layouts & nav`).
    - Right callout card: Crisp result/status readout (e.g. `✓ 7 routes wired · ProtectedRoute + 404 ready`).
    - 2 micro pill badges anchored near the bottom edges of the canvas (`ROUTES` & `NAV`, `GUARDS` & `OAUTH`, `SCSS` & `TOKENS`, etc.).
  - **Clean Lifecycle, Reduced Motion & SSR Safety**:
    - Use `ResizeObserver` to keep renderer/camera crisp at `Math.min(window.devicePixelRatio, 2)`.
    - Dispose all geometries, materials, and `WebGLRenderer` on unmount.
    - Guard `typeof window !== 'undefined'` and catch WebGL initialization failure (fallback to a clean static minimal stack graphic if WebGL is unavailable or in Vitest SSR) so `pages.test.ts` passes with 0 errors.
    - If `prefers-reduced-motion: reduce` is active, disable auto-cycling and continuous floating motion while keeping click-to-select smooth.

### 3. Bottom Centered Search Bar
Directly below the interactive card, centered (`mx-auto mt-6 max-w-md`):
- Compact search trigger button styled like an input with a trailing magnifying glass button (`Search modules, routes, charts, OAuth...` + `Ctrl K` / `⌘K`), opening `CommandPalette`.

---

## Verification
- `npx tsc --noEmit` — 0 errors.
- `npm test` — all tests pass (including `pages.test.ts` SSR rendering `HomePage`).
- `npm run build` — clean production build.
