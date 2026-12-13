# Baseframe v3 Plan — shadcn-Style Docs Layout, Charts, Responsive CSS/SCSS Breakpoints, Google OAuth Guide, GitHub Stars & Buy Me a Coffee

> **Target Workspace**: `C:\Users\rafae\.t3\projects\website-scaffolding`
> **Execution Order**: Run after `docs/PLAN_V2.md` is complete. Keep all V2 features (Lenis + GSAP, Dicoding-style landing page, real local SVG stack logos, custom UI dropdown, Project & Route Starter) intact.

---

## 1. Top Navbar Redesign (shadcn/ui Style + GitHub Stars + Buy Me a Coffee)

### Navigation Items (Left)
Update `TopNavbar.tsx` and `nav-links.ts` to match the crisp, flat developer-docs navigation bar:
- Brand logo (`Baseframe`) + primary nav links:
  - `Home` (`/`)
  - `Docs` (`/docs`)
  - `Components` (`/modules`)
  - `Templates` (`/templates`)
  - `Charts` (`/charts`)
  - `Starter` (`/studio/starter`)
  - `Studios` (`/studio/rbac` — or compact dropdown / direct links for RBAC & Token Studio)

### Right Utility Cluster (Matching Reference Screenshot 2)
Order from left to right on desktop (`md+`):
1. **Search Trigger Pill**: Rounded input-style button (`Search documentation...` + `⌘K` / `Ctrl K` badge) opening `CommandPalette`.
2. **Vertical Hairline Divider** (`h-4 w-px bg-border`).
3. **GitHub Star Counter (`<GitHubStarButton />`)**:
   - Clean GitHub mark SVG + formatted star count (e.g. `1.2k`, `420`).
   - Fetches `https://api.github.com/repos/${SITE_CONFIG.githubRepo}` once per session (cached in `sessionStorage` with TTL, aborted on unmount).
   - Gracefully falls back to `SITE_CONFIG.fallbackStars` when offline, rate-limited, or if the placeholder repo doesn't exist yet (zero console errors).
4. **Theme Toggle**: Crisp half-circle contrast icon (`Contrast` or custom SVG matching the reference screenshot) switching Light/Dark cleanly.
5. **Vertical Hairline Divider** (`h-4 w-px bg-border`).
6. **Buy Me a Coffee Button (`<BuyMeACoffeeButton />`)**:
   - High-contrast rounded pill button (`bg-foreground text-background hover:opacity-90`) with `Coffee` icon + `Buy me a coffee` (icon-only on compact screens), opening `SITE_CONFIG.buyMeACoffeeUrl` in a new tab (`target="_blank" rel="noopener noreferrer"`).
7. **Default Stack Selector**: Keep accessible cleanly in the docs/catalog toolbar & mobile drawer (or compact icon-only trigger in header if space permits without crowding).

### Centralized Site Config (`src/config/site.ts`)
Create `src/config/site.ts` so the repo owner can swap their real GitHub repo and Buy Me a Coffee username in one line:
```ts
export const SITE_CONFIG = {
  name: 'Baseframe',
  githubRepo: 'baseframe-dev/baseframe',
  githubUrl: 'https://github.com/baseframe-dev/baseframe',
  buyMeACoffeeUrl: 'https://buymeacoffee.com/baseframe',
  fallbackStars: 1200,
} as const;
```

---

## 2. 3-Column Documentation Layout (`/docs` & `/docs/:slug`)

Match the clean 3-column shadcn/ui documentation layout from Reference Screenshot 1 (full Light & Dark mode parity):

### Layout Structure (`src/components/docs/DocsLayout.tsx`)
1. **Left Sidebar (`w-[240px]`, sticky, independent thin scroll; slide-over drawer on mobile)**:
   - **`Sections`** group:
     - `Introduction` (`/docs`)
     - `Installation & Routes` (`/docs/installation`)
     - `Responsive Breakpoints` (`/docs/responsive-breakpoints`)
     - `Google OAuth Setup` (`/docs/google-oauth`)
     - `RBAC Guide` (`/docs/rbac`)
     - `Theming & Tokens` (`/docs/theming`)
   - **`Modules / Components`** groups below (all registry modules grouped by category, clickable to `/modules/:slug`, with active pill highlight `bg-muted text-foreground font-medium rounded-md`).
2. **Center Article Column (`min-w-0 max-w-3xl mx-auto`)**:
   - **Article Header**:
     - Large `<h1>` title (`text-3xl font-semibold tracking-tight`) on the left.
     - Right action cluster: **`Copy Page`** button (copies clean Markdown of the current doc page with checkmark feedback) + **`←` Previous / `→` Next** icon buttons linking sequentially through the doc pages.
   - **Lead Description**: Muted intro paragraph (`text-base text-muted-foreground leading-7`).
   - **Structured Content Blocks**: Crisp prose, bold callout sentences, bullet lists with bold lead-ins, `<h2>` / `<h3>` sections with stable `id` anchors, copyable multi-tab code blocks, step-by-step numbered checklists, and interactive demos where relevant.
   - **Bottom Prev/Next Cards**: Clean navigation links to the previous and next doc sections.
3. **Right Sidebar (`w-[220px]`, sticky on `xl+`)**:
   - **`On This Page` TOC**: Lists all `<h2>` / `<h3>` headings of the active doc page with `IntersectionObserver` scroll-spy highlighting the currently visible section.
   - **Support / Quick-Start Card** below TOC (subtle rounded-xl card `border border-border bg-surface-subtle p-4`, mirroring the right-side card in Reference Screenshot 1):
     - Title: `Support Baseframe`
     - Short text: `Open-source scaffolding modules for every modern stack. Fuel new templates & updates.`
     - CTA Button: `Buy me a coffee` (links to `SITE_CONFIG.buyMeACoffeeUrl`).

Apply the same clean 3-column docs feel (with Left Sidebar + Right `On This Page` or Module Meta) consistently across `/docs/*` and `/modules/:slug`.

---

## 3. Charts Module & `/charts` Route

### Dedicated Route (`/charts`) + Registry Module (`charts-analytics`)
1. **Registry Module `charts-analytics` (Category: `components`)**:
   - **Interactive Live Preview**:
     - Clean, responsive SVG-based charts styled with semantic theme tokens (`--chart-1` .. `--chart-5` defined for both Light and Dark modes in `src/styles/index.css`).
     - Supports **4 chart types**: `Area`, `Bar`, `Line`, and `Donut` with interactive hover tooltips, smooth transitions, optional gridlines, and optional legend.
     - Controls: `Chart Type` (`area` | `bar` | `line` | `donut`), `Range` (`7d` | `30d` | `12m`), `Show Grid` (`boolean`), `Show Legend` (`boolean`).
   - **Multi-Framework Copy-Paste Snippets**:
     - `react` (typed responsive SVG/Recharts-ready Chart Card component + CSS variables)
     - `nextjs` (`'use client'` Analytics Chart Card for App Router)
     - `vue` (Vue 3 `<script setup lang="ts">` reactive Chart Card)
     - `angular` (Angular 19+ standalone Signal Chart component)
     - `html-css` (Pure HTML + CSS custom properties bar/donut chart)
     - `js` / `ts` (Reusable chart scale & SVG path generator utilities)
2. **`/charts` Page (`src/pages/ChartsPage.tsx`)**:
   - Showcase gallery displaying Area, Bar, Line, and Donut chart cards side-by-side with theme-aware tooltips, dataset toggles, and direct 1-click "View & Copy Code" links to `/modules/charts-analytics` (plus inline copy drawer/tabs).

---

## 4. Responsive CSS & SCSS Breakpoint Template (Screen Breakdown)

### A. Registry Module: `responsive-breakpoints` (Category: `tokens`)
- **Interactive Live Preview**:
  - Visual **Screen Breakdown Inspector** with clickable/selectable screen tiers:
    - `xs` (`< 640px` — Small Mobile, 4 cols, 16px gutter)
    - `sm` (`640px+` — Large Mobile, 4 cols, 16px gutter)
    - `md` (`768px+` — Tablet, 8 cols, 24px gutter)
    - `lg` (`1024px+` — Laptop, 12 cols, 24px gutter)
    - `xl` (`1280px+` — Desktop, 12 cols, 32px gutter)
    - `2xl` (`1536px+` — Wide Display, 12 cols, 32px gutter)
  - Displays a live responsive grid visualizer showing active breakpoint badge, column count, container max-width, fluid `clamp()` font scale preview, and exact CSS `@media` / SCSS `@include up(...)` rule for the selected tier.
- **Copy-Paste Snippets**:
  - `html-css`:
    - `styles/_breakpoints.scss` — Complete SCSS breakpoint map (`$breakpoints`), `@mixin up($bp)`, `@mixin down($bp)`, `@mixin between($min, $max)`, `@mixin only($bp)`, `@mixin container`, `@mixin touch-device` / `@mixin hover-device`, fluid `clamp()` helper function, and responsive 12-column grid mixins.
    - `styles/breakpoints.css` — Pure CSS mobile-first media query template, `@container` query template, CSS custom properties (`--container-max`, `--gutter`, `--grid-cols`, fluid `--text-h1..body`), and responsive layout utility classes.
  - `react` — `useBreakpoint.ts` & `useMediaQuery.ts` hooks with SSR safety.
  - `nextjs` — `'use client'` `useBreakpoint.ts` + Tailwind v4 `@theme` custom breakpoint tokens.
  - `vue` — `useBreakpoint.ts` composable.
  - `angular` — `BreakpointService` using Angular Signals (`toSignal` + `matchMedia`).
  - `ts` — Typed `BREAKPOINTS` constant map & `matchBreakpoint()` helper.

### B. Docs Page: `/docs/responsive-breakpoints`
- Clear screen breakdown reference table (`xs` through `2xl`: px range, target devices, container max-width, grid columns, recommended gutter).
- Mobile-first vs desktop-first explanation, SCSS mixin usage examples, pure CSS `@media` + `@container` examples, and fluid typography `clamp()` cheat sheet.

---

## 5. Google OAuth 2.0 Setup Guide & Module

### A. Docs Page: `/docs/google-oauth`
Comprehensive, step-by-step developer guide inside the 3-column Docs layout:
1. **Google Cloud Console Setup Checklist**:
   - Step 1: Create/Select Project in Google Cloud Console.
   - Step 2: Configure **OAuth Consent Screen** (External/Internal, App Name, Authorized Domains, Scopes: `openid`, `email`, `profile`).
   - Step 3: Create **OAuth 2.0 Client ID** (Web Application) with exact **Authorized JavaScript Origins** (`http://localhost:5173`, `https://yourapp.com`) and **Authorized Redirect URIs** (`http://localhost:3000/api/auth/google/callback`, `https://yourapp.com/api/auth/google/callback`).
2. **Environment Variables (`.env.example`)**:
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `APP_URL`, `SESSION_SECRET`.
3. **Architecture & Security Checklist**:
   - Authorization Code Flow with `state` (CSRF protection) + PKCE (`code_verifier` / `code_challenge`), `HttpOnly` + `Secure` + `SameSite=Lax` session cookies, server-side `id_token` verification, and account linking by `sub` (never trust unverified email alone).
4. **Copy-Paste Stack Implementations** (tabbed right inside the doc + mirrored as registry module `google-oauth-setup`):
   - `nextjs` — App Router Route Handlers (`/api/auth/google` + `/api/auth/google/callback`) + Sign-in button
   - `react` — Google Sign-in button + PKCE redirect helper + callback handler
   - `express` — Express `/auth/google` & `/auth/google/callback` router with `state` cookie check & token exchange
   - `nestjs` — `GoogleAuthController` & `GoogleAuthService`
   - `vue` & `angular` — Client login trigger + callback route handler
   - `prisma` — `User` & `OAuthAccount` (`provider`, `providerAccountId`, `@@unique([provider, providerAccountId])`)
   - `ts` — Pure TypeScript Google OAuth URL builder, code-to-token exchanger, and user profile fetcher

### B. Registry Module: `google-oauth-setup` (Category: `rbac-auth`)
- Interactive preview simulating the Google OAuth flow step-by-step (`1. Click Sign in with Google` -> `2. Generate state & PKCE` -> `3. Redirect to Google` -> `4. Callback & verify id_token` -> `5. Create Session Cookie`) with interactive step stepper and live payload inspector!

---

## 6. Verification Checklist
1. Ensure `.scss` extension is mapped cleanly in `src/registry/snippet-loader.ts` (and Prism grammar in `src/lib/prism-setup.ts` so SCSS highlights cleanly!).
2. Update `src/registry/registry.test.ts` for the new total module count (31 modules: 27 original + `project-route-setup` + `charts-analytics` + `responsive-breakpoints` + `google-oauth-setup`) and ensure all snippets parse/validate cleanly.
3. Run `npx tsc --noEmit` (0 errors).
4. Run `npm test` (all tests pass, including SSR preview smoke tests for all 31 modules and docs page rendering).
5. Run `npm run build` (clean production build).
6. Update `README.md` with `/docs`, `/charts`, `SITE_CONFIG` (GitHub Stars & Buy Me a Coffee), and updated module list.
