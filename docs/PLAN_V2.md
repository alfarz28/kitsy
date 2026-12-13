# Baseframe v2 Upgrade Plan — Motion, Dicoding-Style Landing, Real Stack Logos, Custom Dropdown & Project Route Starter

> **Target Workspace**: `C:\Users\rafae\.t3\projects\website-scaffolding`
> **Goal**: Upgrade Baseframe with smooth scrolling (`lenis`) + choreography (`gsap`), a structured Dicoding-inspired landing page, real local SVG framework logos (replacing colored dots), a custom accessible UI dropdown (replacing all native browser `<select>` elements), and a complete Project & Route List scaffolding starter (both as a registry module and an interactive generator).

---

## 1. Smooth Scroll (`lenis`) & Motion (`gsap`) Setup

### Dependencies
Install:
```bash
npm install lenis gsap
```

### Architecture (`src/lib/smooth-scroll.ts` & `src/components/layout/SmoothScrollProvider.tsx`)
1. Register `ScrollTrigger` once via `gsap.registerPlugin(ScrollTrigger)`.
2. Create a `SmoothScrollProvider` wrapping `<AppShell />` (or mounted inside `AppShell`):
   - Respect `window.matchMedia('(prefers-reduced-motion: reduce)').matches` — if reduced motion is enabled, skip Lenis and keep native instant scrolling.
   - Instantiate `Lenis` (`duration: 1.05`, `smoothWheel: true`, `touchMultiplier: 1.5`) and bridge it with GSAP:
     - `lenis.on('scroll', ScrollTrigger.update)`
     - Drive `lenis.raf(time * 1000)` via `gsap.ticker.add(...)` and `gsap.ticker.lagSmoothing(0)`.
   - Expose `stop()` / `start()` (or listen to modal/drawer/command-palette open state) so background scroll locks cleanly when `CommandPalette` or `Drawer` is open.
   - On `location.pathname` change (`useLocation`), immediately scroll to top (`lenis.scrollTo(0, { immediate: true })`) and call `ScrollTrigger.refresh()` after paint.
   - Clean up `gsap.ticker.remove`, `lenis.destroy()`, and `ScrollTrigger.getAll().forEach(t => t.kill())` on unmount.
3. Ensure test environment safety: in Vitest/SSR where `window` or `matchMedia` may be absent, guard initialization cleanly so `npm test` stays 100% green.

---

## 2. Download & Integrate Real Framework Logos (Replace Colored Dots)

### Local SVG Assets (`src/assets/logos/` or `public/logos/`)
Download official/clean SVG marks for all 10 stacks and store them locally in the repo (so there are zero runtime CDN dependencies or broken external images). Fetch clean SVGs (e.g. from Simple Icons / official repos) for:
1. `react.svg` — React atom mark
2. `nextjs.svg` — Next.js mark (monochrome, adapts to Light/Dark via `currentColor` or `dark:invert`)
3. `vue.svg` — Vue 3 chevron mark
4. `angular.svg` — Angular shield/A mark
5. `html-css.svg` — HTML5 shield mark
6. `js.svg` — JavaScript square mark
7. `ts.svg` — TypeScript square mark
8. `express.svg` — Express mark (monochrome, adapts to Light/Dark via `currentColor`)
9. `nestjs.svg` — NestJS cat/crest mark
10. `prisma.svg` — Prisma prism mark (monochrome, adapts to Light/Dark via `currentColor`)

### Component Refactor (`src/components/module/StackIcon.tsx` & `StackBadge.tsx`)
- Create `<StackIcon stack={stack} size={14 | 16 | 20} className="..." />` that renders the local SVG cleanly with proper `aria-hidden` and automatic Light/Dark contrast for monochrome marks (`nextjs`, `express`, `prisma`).
- Update `StackBadge.tsx` so `StackBadge` uses `<StackIcon />` instead of `<StackDot />`. (Keep `StackDot` exported only if anything tests it, or update all call sites to `StackIcon`.)
- Replace all dot indicators across:
  - `HomePage.tsx` (ecosystem logo strip, stack coverage table headers, studio chips)
  - `StackFilterBar.tsx`
  - `StackSelector.tsx` (custom dropdown trigger + option rows)
  - `CodePanel.tsx` & `ExportPanel.tsx` (framework tabs)
  - `ModuleCard.tsx` & `TemplatesPage.tsx`

---

## 3. Custom Accessible UI Dropdown (No Native `<select>`)

### Problem
`src/components/ui/Select.tsx` currently wraps a native `<select>`, which triggers the browser's unstyled OS dropdown menu.

### Solution (`src/components/ui/Select.tsx` / `src/components/ui/Dropdown.tsx`)
Replace the native `<select>` UI with a custom, fully accessible React dropdown component (can also keep a clean `Select` API so existing callers migrate effortlessly):
- **Visual Design**:
  - Matches Baseframe's minimalist developer-docs aesthetic: `bg-background`, 1px `border-border-strong`, subtle elevated shadow, smooth scale/opacity enter transition, rounded-lg popover panel (`z-50`), max-height with thin custom scrollbar.
  - Trigger button displays optional leading icon (e.g. `<StackIcon />`), selected label, and animated rotating `ChevronDown`.
  - Option items display optional leading icon, label, optional muted description/badge, hover/active state (`bg-muted`), and trailing `Check` icon for the active selection.
  - Optional section group headers (e.g., `Frontend`, `Core`, `Backend` in `StackSelector`).
- **Behavior & Accessibility**:
  - Render dropdown menu via `createPortal(..., document.body)` with dynamic `getBoundingClientRect()` positioning (auto-flip upward if near bottom viewport edge, auto-align left/right so it never overflows or gets clipped by `overflow-hidden` containers).
  - Close on outside click, `Escape`, or `Tab`.
  - Full keyboard navigation: `ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter` / `Space` to select.
  - Proper ARIA attributes: `role="combobox"`, `aria-expanded`, `aria-haspopup="listbox"`, `role="listbox"`, `role="option"`, `aria-selected`.
- **Audit & Replace Every Native `<select>`**:
  - `src/components/layout/StackSelector.tsx` (shows real framework SVG logo + grouped stacks)
  - `src/components/module/ControlBar.tsx` (all `select`-type preview controls)
  - `src/features/rbac-studio/*` (any role/preset/action selectors)
  - `src/features/token-studio/*` (any token/preset selectors)
  - Verify via grep that zero raw `<select>` elements remain in the main app UI (excluding copy-paste snippet files).

---

## 4. Dicoding-Inspired Landing Page (`src/pages/HomePage.tsx`)

Redesign `HomePage.tsx` following the proven, high-clarity structural flow of **https://www.dicoding.com**, translated into Baseframe's crisp developer-docs visual language (Light & Dark mode parity, zero marketing fluff, authentic developer content):

1. **Hero Section (Above the Fold — Split Editorial Layout)**:
   - Left column: Crisp eyebrow pill (e.g., `28+ Modules · 10 Stacks · Zero Lock-In`), bold editorial `<h1>`, concise value proposition, primary CTA (`Start Scaffolding` -> `/studio/starter`) + secondary CTA (`Browse Catalog` -> `/modules`), plus the quick `⌘K` search trigger.
   - Right column: Interactive live preview card (upgraded frame with `FrameCorners`, segmented module switcher, and "Open module" link).
   - **GSAP Entrance**: Subtle staggered fade-up (`y: 18 -> 0`, `opacity: 0 -> 1`, `duration: 0.65`, `ease: 'power3.out'`) using `gsap.context()` inside `useEffect`.

2. **Supported Stack Ecosystem Bar (Dicoding "Partner Global" Strip)**:
   - Clean bordered band displaying all **10 downloaded framework logos** (`React`, `Next.js`, `Vue 3`, `Angular`, `HTML/CSS`, `Plain JS`, `Plain TS`, `Express`, `NestJS`, `Prisma`) with label + subtle hover lift. Clicking any logo navigates to `/modules?stack=<id>`.

3. **Scaffolding Paths Section (Dicoding "Learning Path" Interactive Track Explorer)**:
   - Structured two-pane / pill-tabbed interactive section titled e.g. **"Scaffolding Paths"**:
   - Left/Top selectable path pills with real framework logos:
     - *React + Vite SaaS App*
     - *Next.js App Router Product*
     - *Vue 3 Admin Dashboard*
     - *Angular Enterprise Portal*
     - *Full-Stack RBAC API (Express / NestJS + Prisma)*
     - *Zero-Framework Web Kit (HTML / JS / TS)*
   - Right/Body panel displays the step-by-step scaffolding roadmap for that chosen path (Step 1: Project & Route Setup -> Step 2: Layout Shell -> Step 3: Auth & RBAC -> Step 4: Core UI -> Step 5: Utilities), where each card links directly to the corresponding Baseframe module or studio!
   - Smooth GSAP transition when switching paths and subtle `ScrollTrigger` stagger on scroll entry.

4. **Why Baseframe — Interactive Feature Showcase (Dicoding "Kenapa Dicoding?" Split Accordion)**:
   - Left column: 4 expandable/clickable feature rows (e.g. *1. Own every line of code*, *2. Idiomatic across 10 stacks*, *3. Route-first project bootstrapping*, *4. Visual RBAC & Token Studios*).
   - Right column: Live contextual visual/code preview panel that updates smoothly when clicking each feature.

5. **Interactive Studios & Stack Coverage**:
   - 3-card studio grid highlighting **Project & Route Starter (`/studio/starter`)**, **RBAC Studio (`/studio/rbac`)**, and **Token Studio (`/studio/tokens`)** with real framework logos.
   - Collapsible or clean **Stack Coverage Matrix** below (now using real `<StackIcon />` logos in the table header!).

6. **Closing CTA Banner (Dicoding "Tunggu apa lagi?" Section)**:
   - High-contrast editorial closing card with subtle GSAP reveal: *"Ready to skip boilerplate?"* + buttons to launch **Project & Route Starter** or **Explore All Modules**.

---

## 5. Initial Project Setup with Routes & Route List

Address the user's requirement: *"buatin juga setup awal yang sudah ada routes nya, buat gimana caranya agar misalnya ingin membuat sebuah react project, itu langsung ada routes dan list route"*.

Implement this in **two tightly integrated places**:

### A. Interactive "Project & Route Starter" Studio (`/studio/starter`)
Add a dedicated route `/studio/starter` (linked in `TopNavbar`, `CommandPalette`, and `HomePage`) that lets developers configure a fresh project and immediately get a **pre-wired router + centralized route list**:
1. **Configuration Controls (using the new Custom Dropdown & toggles)**:
   - **Framework**: `React (Vite + React Router v7)` (default), `Next.js (App Router)`, `Vue 3 (Vite + Vue Router)`, `Angular (Standalone Router)`.
   - **Options**: TypeScript / JavaScript toggle, Tailwind CSS toggle, Protected Route / Auth Guard toggle, Layout Shell (`PublicLayout` + `DashboardLayout`) toggle, Lazy Loading (`React.lazy` / dynamic import) toggle.
   - **Starter Presets**: *SaaS Dashboard*, *Company / Marketing Site*, *Admin + RBAC Portal*, *Minimal Blank*.
2. **Interactive Route List Editor**:
   - Table/list where users can **add, edit, reorder, or remove routes**, each with:
     - `path` (e.g. `/`, `/login`, `/dashboard`, `/users`, `/users/:id`, `/settings`)
     - `name` / `label` (e.g. `Home`, `Login`, `Dashboard`, `Users`, `User Detail`, `Settings`)
     - `component` (e.g. `HomePage`, `LoginPage`, `DashboardPage`, `UsersPage`, `UserDetailPage`, `SettingsPage`)
     - `layout` (`public` | `app` | `auth`)
     - `access` (`public` | `protected` | `role:admin`)
     - `showInNav` (`boolean`)
3. **Live Visual Route Tree & Folder Structure Preview**:
   - Shows the resulting folder tree (`src/routes/routeList.ts`, `src/routes/AppRouter.tsx`, `src/routes/ProtectedRoute.tsx`, `src/components/AppNav.tsx`, `src/pages/...`) and a live preview of the auto-generated navigation bar + route table.
4. **Deterministic Multi-File Code Generator (1-Click Copy)**:
   Generates ready-to-paste files tailored to the user's exact Route List and selected framework:
   - `01-setup.sh` — CLI bootstrap commands (`npm create vite@latest my-app -- --template react-ts`, `npm install react-router-dom tailwindcss ...`, folder creation)
   - `src/routes/routeList.ts` — **Single source of truth**: typed `AppRouteConfig[]` array + `ROUTES` path constants (`ROUTES.HOME`, `ROUTES.DASHBOARD`, etc.) + `NAV_ROUTES` helper
   - `src/routes/AppRouter.tsx` (or `router/index.ts` / `app.routes.ts` / `routes.ts`) — Automatically maps `ROUTE_LIST` into `<Routes>` / router config with layouts, lazy loading, auth guard, and 404 fallback
   - `src/components/NavFromRoutes.tsx` — Navigation component rendered dynamically from `ROUTE_LIST` (no hardcoded duplicate links!)
   - `src/pages/PageStubs.tsx` — Minimal page exports / starter `main.tsx` wiring

### B. Registry Module: `project-route-setup` (in `utilities` or `layouts` category)
Also register **`project-route-setup`** ("Project Setup & Route List") as a first-class module in `src/registry/` (bringing the catalog from 27 to **28 modules**) with:
- Interactive preview showing the live Route List table + simulated route switcher + folder tree.
- Real idiomatic snippet files for `react`, `nextjs`, `vue`, `angular`, `ts`, and `js`.
- Link to open and customize it further in `/studio/starter`.

---

## 6. Verification Checklist
1. `npx tsc --noEmit` — 0 errors.
2. `npm test` — Update `registry.test.ts` (28 modules + new module checks), add unit tests for the Project & Route Starter generator (`src/features/route-starter/generators.test.ts`) verifying all presets & frameworks emit valid, parseable code, and ensure `previews.test.ts` passes for all 28 previews.
3. Grep check: verify zero native `<select>` elements remain in `src/components/` and `src/features/` and `src/pages/` (outside `src/registry/snippets/`).
4. Verify all 10 SVG logo files exist locally in the repository and render cleanly in both Light and Dark themes.
5. `npm run build` — clean production build with zero warnings/errors.
6. Update `README.md` with `/studio/starter`, Lenis + GSAP notes, and updated module count.
