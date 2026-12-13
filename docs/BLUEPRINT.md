# Baseframe — Product Blueprint & Technical Architecture

> **Document Purpose**: Complete product specification, information architecture, module catalog, interactive studio design, and frontend technical architecture for **Baseframe**, a developer-facing website scaffolding and multi-framework module hub. Designed to be executed end-to-end by an implementation agent without ambiguity.

---

## 1. Product Identity & Value Proposition

### Name & Positioning
- **Product Name**: **Baseframe**
- **Tagline**: *Production foundations you own. Copy-paste UI primitives, page shells, and RBAC modules across every modern web stack.*
- **Domain Concept**: `baseframe.dev`
- **Aesthetic Direction**: Minimalist developer-docs aesthetic inspired by **shadcn/ui**, **Linear**, and **Vercel Docs** — crisp neutral surfaces, 1px hairline borders, high-contrast typography, generous whitespace, zero marketing bloat, and first-class **Light & Dark** mode support.

### Why Developers Bookmark & Use Baseframe Daily
1. **Zero Lock-In, Code-Ownership Model**: Like shadcn/ui, developers copy clean, readable source code directly into their repositories instead of fighting opaque npm packages or overriding framework themes.
2. **Eliminates Day-Zero Scaffolding Tax**: Goes far beyond isolated UI buttons. Covers the exact repetitive foundations every serious web app rebuilds — auth flows, collapsible app shells, typed fetch clients, dark mode boot scripts, elevation systems, and full-stack RBAC engines.
3. **True Multi-Framework Fluency**: Freelancers, agencies, and polyglot engineering teams constantly move across stacks (React, Next.js, Vue 3, Angular, Vanilla HTML/JS/TS, Express, NestJS, Prisma). Baseframe provides **idiomatic, framework-native implementations** for each target stack rather than generic pseudo-code.
4. **Interactive Config-to-Code Studios**: Instead of hand-editing boilerplate, developers visually configure role-permission matrices in the **RBAC Studio** or tweak multi-layer elevations and button tokens in the **Token Studio**, test them live, and copy production-ready code tailored to their exact configuration.

### Target Personas
- **Solo Developers & Indie Hackers**: Need production-grade auth pages, pricing tables, and RBAC guards in minutes without wiring heavy dependencies.
- **Agencies & Consultancies**: Deliver client projects across React, Next.js, Vue, Angular, and NestJS/Express and need consistent, clean architectural starters.
- **Product Engineering Teams**: Standardize design tokens, elevation scales, form controls, and permission engines across frontend and backend repos.

---

## 2. Information Architecture & Navigation

### Application Routes (SPA)
Use `react-router-dom` (`BrowserRouter`) with clean, bookmarkable URLs and URL-synced query parameters where filtering applies:

| Route | View Name | Purpose |
| :--- | :--- | :--- |
| `/` | **Home / Overview** | Crisp developer landing page: value proposition, instant `⌘K` search bar, supported stack matrix, interactive mini-preview showcase, 6 category entry cards, and direct links to RBAC Studio & Token Studio. |
| `/modules` | **Module Catalog** | Filterable directory of all copy-paste modules. Syncs `?category=`, `?stack=`, and `?q=` query params. Displays left category sidebar, stack filter pills, search input, and clean module cards. |
| `/modules/:slug` | **Module Detail** | Full documentation view for a single module: live interactive preview stage, prop/state controls, viewport & surface-theme switches, tabbed multi-framework code viewer, install/usage notes, and prev/next navigation. |
| `/templates` | **Templates & Shells Gallery** | Visual showcase focused on full layout shells and complete product pages (Navbars, Sidebar Shell, Auth Split, Login, Signup, Pricing, Settings, Error/Empty states) with larger aspect-ratio previews and quick stack filters. |
| `/studio/rbac` | **Interactive RBAC Studio** | Visual Role × Resource × Action matrix editor, starter presets, live `can(role, action, resource)` tester with trace explanation, and real-time code generator for 8 stacks. |
| `/studio/tokens` | **Design Token & Style Playground** | Two-tab interactive studio (`?tab=shadows` \| `?tab=buttons`): Multi-layer Shadow & Elevation Builder + Button Style Customizer with live preview and multi-framework code export. |
| `*` | **404 Not Found** | Minimal developer-styled 404 view with `⌘K` trigger and return links to `/` and `/modules`. |

### Global Navigation Chrome
1. **Top Sticky Header (`h-14`, 56px, `backdrop-blur-md`, 1px bottom border)**:
   - **Left**: `Baseframe` geometric SVG mark + wordmark (`/`), followed by primary nav links: `Modules` (`/modules`), `Templates` (`/templates`), `RBAC Studio` (`/studio/rbac`), `Token Studio` (`/studio/tokens`).
   - **Right**:
     - **Command Palette Trigger**: Compact input-styled button (`Search modules...` + `⌘K` / `Ctrl K` kbd pill).
     - **Preferred Stack Selector**: Compact dropdown (`Default Stack: React`, `Next.js`, `Vue 3`, `Angular`, etc.) persisted in `localStorage`. Automatically selects the user's preferred code tab on every module detail page when available.
     - **Theme Toggle**: Cycles or switches `Light` / `Dark` / `System`, persisted in `localStorage`, backed by an inline zero-FOUC script in `index.html`.
     - **Mobile Menu Button** (`< md`): Opens a clean slide-over navigation drawer.

2. **Docs-Style Category Sidebar** (visible on `/modules` and `/modules/:slug`; collapsible drawer on mobile):
   - Lists the 6 module categories with item counts and expandable/listed module links for rapid jumping without returning to the catalog grid.
   - Highlights the active module and dims modules that do not match an active stack filter (or filters them cleanly when a stack filter is selected).

3. **Global Command Palette (`Ctrl+K` / `Cmd+K`)**:
   - Accessible from any route via keyboard shortcut or header button.
   - Instant client-side fuzzy/substring search across:
     - All modules (title, slug, tags, description, supported stacks)
     - Interactive Studios (`RBAC Studio`, `Shadow & Elevation Studio`, `Button Style Playground`)
     - Quick Actions (`Switch to Dark Mode`, `Switch to Light Mode`, `Set Default Stack: ...`)
   - Full keyboard support: `↑`/`↓` to navigate, `Enter` to open, `Esc` to dismiss.

---

## 3. Complete Module Catalog & Taxonomy (v1 Ready-to-Ship Scope)

### Supported Stack Identifiers & Idiomatic Standards

Every snippet in Baseframe must follow modern, production-grade conventions for its stack — **no placeholder stubs or `// TODO` shortcuts**:

| Stack ID | Display Label | Group | Idiomatic Standard for v1 Code Snippets |
| :--- | :--- | :--- | :--- |
| `react` | React | Frontend | React 19 functional TypeScript (`.tsx`), Tailwind CSS utilities, strict prop types, accessible ARIA attributes. |
| `nextjs` | Next.js | Frontend | Next.js App Router (`.tsx` / `.ts`), explicit `'use client'` directives where state/events exist, Server Components / Route Handlers / `middleware.ts` where appropriate. |
| `vue` | Vue 3 | Frontend | Vue 3 `<script setup lang="ts">`, typed `defineProps` / `defineEmits`, composables, and custom directives (`v-can`). |
| `angular` | Angular | Frontend | Angular 19+ standalone components & directives (no `NgModule`), Signal APIs (`signal`, `computed`, `input`, `output`), `@if`/`@for` control flow, functional `CanActivateFn` guards. |
| `html-css` | HTML / CSS | Frontend | Semantic HTML5 + clean CSS custom properties (`.css`) or self-contained Tailwind markup with zero JS framework dependency. |
| `js` | Plain JS | Core / UI | Modern ES2022+ vanilla JavaScript (DOM helpers, Web APIs, zero external dependencies). |
| `ts` | Plain TS | Core / Arch | Strict TypeScript 5+ (`as const`, discriminated unions, generics, zero framework coupling). |
| `express` | Express | Backend | Node.js + Express typed `RequestHandler` middleware, structured HTTP status codes (`401`/`403`), Express request typing. |
| `nestjs` | NestJS | Backend | NestJS `@SetMetadata` custom decorators, `@Injectable()` `CanActivate` guards using `Reflector`, clean module exports. |
| `prisma` | Prisma | Backend / DB | Valid `schema.prisma` models, relations, indexes, enums, plus typed Prisma Client seed/query helpers. |

---

### Category-to-Stack Applicability Matrix

Stacks are assigned **only where they authentically belong**, ensuring all 10 target stacks receive thorough, practical coverage:

| Category | React | Next.js | Vue 3 | Angular | HTML/CSS | Plain JS | Plain TS | Express | NestJS | Prisma |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Design Tokens & Styles** | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |
| **2. UI Components** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓* | ✓* | — | — | — |
| **3. Layout & Navigation** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓* | — | — | — | — |
| **4. Product Pages & Flows** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓* | — | — | — | — |
| **5. RBAC & Auth Modules** | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ |
| **6. Core Utilities / Starters** | ✓ | ✓ | ✓ | ✓ | ✓* | ✓ | ✓ | ✓* | ✓* | — |

*\*Applied to interactive or logic-heavy modules within that category where vanilla JS, TS, Express, or NestJS adds genuine utility.*

---

### Full v1 Module Inventory (27 Modules)

#### Group 1: Design Tokens & Styles (`tokens`)
1. **`button-styles` — Button System**
   - *Scope*: Primary, secondary, outline, ghost, and destructive variants; `sm`, `md`, `lg`, and `icon` sizes; loading spinner, disabled, and leading/trailing icon states.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
   - *Interactive Preview Controls*: Variant, Size, Loading toggle, Disabled toggle, Icon placement.
2. **`shadow-elevation` — Shadow & Elevation Scale**
   - *Scope*: 5-step elevation hierarchy (`xs`, `sm`, `md`, `lg`, `xl`) calibrated for both light surfaces and dark-mode hairline ring compensation.
   - *Stacks*: `html-css`, `react`, `vue`, `angular`.
   - *Interactive Preview Controls*: Elevation level, Border hairline toggle, Card surface contrast.
3. **`surface-glass-rings` — Color, Surface, Glass & Focus Rings**
   - *Scope*: Semantic CSS custom properties (`--bg`, `--surface`, `--border`, `--text-muted`), subtle frosted glass surface utility, and WCAG 2.2 `:focus-visible` focus ring tokens.
   - *Stacks*: `html-css`, `react`, `nextjs`, `vue`, `angular`.
   - *Interactive Preview Controls*: Surface preset (`solid`, `subtle`, `glass`), Focus ring visibility demo.

#### Group 2: UI Components (`components`)
4. **`inputs-form-controls` — Inputs & Form Controls**
   - *Scope*: Text input, password input with visibility toggle, textarea, select, checkbox, toggle switch, plus helper text and error validation states.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
   - *Interactive Preview Controls*: Control type (`input`, `password`, `select`, `switch`), Validation state (`default`, `error`, `disabled`).
5. **`cards` — Cards & Metric Containers**
   - *Scope*: Content card with hairline header/footer, interactive selectable card, and KPI metric card with trend delta badge.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
   - *Interactive Preview Controls*: Card variant (`default`, `metric`, `interactive`), Density (`compact`, `comfortable`).
6. **`badges-status-pills` — Badges & Status Pills**
   - *Scope*: Neutral, info, success, warning, and destructive tones; subtle vs outline styles; live dot indicator; removable filter chip.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
   - *Interactive Preview Controls*: Style (`subtle`, `solid`, `outline`), Dot indicator toggle, Size (`sm`, `md`).
7. **`modals-dialogs` — Modals & Confirmation Dialogs**
   - *Scope*: Accessible modal dialog with backdrop blur, Escape-to-close, focus management, and destructive action confirmation layout (native `<dialog>` for HTML/JS).
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
   - *Interactive Preview Controls*: Dialog preset (`standard`, `destructive-confirm`, `form-modal`), Open/Close trigger.
8. **`tabs` — Tabs & Segmented Controls**
   - *Scope*: Developer-docs underline tabs and Linear-style pill segmented controls with keyboard arrow navigation and ARIA `tablist`/`tabpanel` semantics.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
   - *Interactive Preview Controls*: Variant (`underline`, `pill`), Full-width toggle.
9. **`data-table` — Data Table**
   - *Scope*: Dense developer table with column sorting, instant text search, status pills, row checkbox selection, pagination controls, and empty-search fallback.
   - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `ts`.
   - *Interactive Preview Controls*: Density (`compact`, `default`), Selectable rows toggle, Empty state toggle.
10. **`alerts-toasts` — Alerts & Toast Notifications**
    - *Scope*: Inline status callout banners (info, success, warning, error) and a lightweight stackable toast notification queue with auto-dismiss and close action.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`, `ts`.
    - *Interactive Preview Controls*: Mode (`inline-alerts`, `toast-trigger`), Severity selector.

#### Group 3: Layout & Navigation Templates (`layouts`)
11. **`navbar-templates` — Navbar Templates**
    - *Scope*: 3 switchable production presets — **SaaS Marketing** (links + CTA), **Developer Docs** (brand + `⌘K` search + version badge + theme toggle), and **App Dashboard** (breadcrumbs + notifications + user menu) — with responsive mobile menu.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
    - *Interactive Preview Controls*: Preset (`saas`, `docs`, `dashboard`), Sticky border toggle.
12. **`sidebar-shell` — Collapsible Sidebar App Shell**
    - *Scope*: Persistent left rail with workspace switcher, grouped navigation items, icon-only collapsed mode, active state highlight, top utility bar, and mobile drawer.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
    - *Interactive Preview Controls*: Collapsed rail toggle, Show workspace switcher toggle.
13. **`auth-split-layout` — Auth Split-Screen Layout**
    - *Scope*: Responsive 50/50 split layout featuring a minimal brand/value panel on the left (hidden cleanly on small screens) and a centered auth form slot on the right.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
    - *Interactive Preview Controls*: Left panel style (`minimal-grid`, `quote-panel`), Form slot (`login`, `signup`).
14. **`footer-templates` — Footer Templates**
    - *Scope*: Two clean presets — **Minimal Docs Footer** (single row, status dot, copyright, links) and **Multi-Column Product Footer** (4 columns + changelog/status bar).
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
    - *Interactive Preview Controls*: Preset (`minimal`, `multi-column`), Status indicator toggle.

#### Group 4: Product Pages & Flows (`pages`)
15. **`login-page` — Login Page**
    - *Scope*: Complete sign-in card with email/password validation, OAuth buttons (GitHub / Google), show-password toggle, loading submit state, and inline auth error banner.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
    - *Interactive Preview Controls*: Show OAuth providers toggle, Simulate error state toggle.
16. **`register-page` — Register / Signup Page**
    - *Scope*: Account creation flow with full name, work email, live password strength indicator (4 criteria), terms consent checkbox, and validation feedback.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
    - *Interactive Preview Controls*: Show password meter toggle, Show company field toggle.
17. **`forgot-reset-password` — Forgot & Reset Password Flow**
    - *Scope*: End-to-end 3-step recovery UX: request reset link -> check-inbox confirmation state -> set new password with confirmation match check.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
    - *Interactive Preview Controls*: Flow step (`request`, `sent`, `reset`).
18. **`pricing-table` — Pricing Table**
    - *Scope*: 3-tier SaaS pricing grid (Starter, Pro highlighted, Enterprise) with interactive Monthly/Annual billing toggle, dynamic savings badge, and clean feature checklist.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`, `js`.
    - *Interactive Preview Controls*: Billing interval (`monthly`, `annual`), Highlight middle tier toggle.
19. **`empty-error-pages` — Empty State & 404 / Error Pages**
    - *Scope*: Switchable system state templates: Empty Collection (with primary CTA), 404 Not Found, 403 Unauthorized, and 500 Internal Error with retry/support actions.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
    - *Interactive Preview Controls*: State preset (`empty`, `404`, `403`, `500`).
20. **`settings-profile-shell` — Settings & Profile Shell**
    - *Scope*: Multi-section account settings layout with left sub-navigation (`Profile`, `Security`, `API Keys`, `Danger Zone`), dirty-state save bar, and destructive account deletion card.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `html-css`.
    - *Interactive Preview Controls*: Active tab (`profile`, `security`, `danger-zone`).

#### Group 5: RBAC & Auth Modules (`rbac`)
21. **`rbac-permission-engine` — Role & Permission Engine**
    - *Scope*: Zero-dependency typed permission evaluator with `Role`, `Resource`, `Action` types, optional role inheritance, wildcard `*` support, `can(role, action, resource)`, and `assertCan()`.
    - *Stacks*: `ts`, `js`, `react`, `nextjs`, `vue`, `angular`, `express`, `nestjs`.
    - *Interactive Preview Controls*: Interactive inline tester (pick role, action, resource -> live boolean result + link to full RBAC Studio).
22. **`route-component-guards` — Route & Component Guards**
    - *Scope*: Frontend authorization wrappers: React `<Can>` + `usePermission` + `ProtectedRoute`, Next.js `middleware.ts` + Server Component `requireRole()`, Vue 3 `v-can` directive + `usePermission` + router `beforeEach`, Angular `*hasPermission` signal directive + `CanActivateFn`.
    - *Stacks*: `react`, `nextjs`, `vue`, `angular`, `ts`.
    - *Interactive Preview Controls*: Simulated active role switcher (`admin`, `editor`, `viewer`) showing UI buttons/routes locking and unlocking live.
23. **`backend-rbac-middleware` — Backend Middleware & Decorators**
    - *Scope*: Server-side authorization enforcement: Express `requirePermission(action, resource)` middleware, NestJS `@RequirePermissions()` decorator + `PermissionsGuard` (`Reflector`), Next.js `withPermission()` App Router API wrapper, and framework-agnostic policy handler.
    - *Stacks*: `express`, `nestjs`, `nextjs`, `ts`, `js`.
    - *Interactive Preview Controls*: Simulated HTTP request tester (`GET /api/billing`, `DELETE /api/users/42`, `POST /api/posts`) showing live `200 OK` vs `403 Forbidden` JSON responses by role.
24. **`rbac-database-schema` — RBAC Database Schema & Seed**
    - *Scope*: Normalized relational RBAC schema (`User`, `Role`, `Permission`, `UserRole`, `RolePermission`, optional `Organization` multi-tenant scoping), Prisma schema + typed seed script + Express/NestJS repository query helper.
    - *Stacks*: `prisma`, `ts`, `nestjs`, `express`.
    - *Interactive Preview Controls*: Interactive Entity-Relationship summary toggle (`Single-Tenant` vs `Multi-Tenant Org-Scoped`).

#### Group 6: Core Utilities & Starters (`utilities`)
25. **`typed-api-client` — Typed Fetch / API Client**
    - *Scope*: Lightweight wrapper over native `fetch` with base URL, bearer token injection, `AbortController` timeout, typed `ApiError`, and clean `get`/`post`/`patch`/`delete` methods.
    - *Stacks*: `ts`, `js`, `react`, `nextjs`, `vue`, `angular`, `express`.
    - *Interactive Preview Controls*: Interactive simulated request runner (toggle `200 OK`, `401 Unauthorized`, `500 Error`, `Timeout`) displaying structured response/error object.
26. **`form-validation` — Form Validation Engine**
    - *Scope*: Composable rule-based form validator (required, email, minLength, pattern, match, custom async) returning typed field-level error maps — usable standalone or paired with React/Next.js/Vue/Angular forms and Express/NestJS request validation.
    - *Stacks*: `ts`, `js`, `react`, `nextjs`, `vue`, `angular`, `express`, `nestjs`.
    - *Interactive Preview Controls*: Live mini form showing real-time validation state and resulting `errors` JSON object.
27. **`dark-mode-manager` — Dark Mode Manager**
    - *Scope*: Flicker-free Light/Dark/System theme engine with `localStorage` persistence, `matchMedia('(prefers-color-scheme: dark)')` live sync, and inline `<head>` boot script to prevent FOUC.
    - *Stacks*: `html-css`, `js`, `ts`, `react`, `nextjs`, `vue`, `angular`.
    - *Interactive Preview Controls*: Interactive 3-way theme preview switcher showing resolved `classList` and `localStorage` payload.

---

## 4. Interactive Features Specification

### 4.1 Live Interactive Preview Stage (Module Detail)
Every module detail page (`/modules/:slug`) renders a dedicated **Preview + Code** workspace:
- **Top Preview Toolbar**:
  - **Viewport Width Toggle**: `Desktop` (`100%`), `Tablet` (`768px`), `Mobile` (`375px`). Constrains the inner stage frame smoothly with a subtle hairline frame border and width readout when not 100%.
  - **Preview Surface Theme Toggle**: `Light` / `Dark` independent of the outer Baseframe app theme (implemented via scoped `.preview-light` / `.preview-dark` CSS variable wrappers on the stage container).
  - **Reset Controls**: Restores default control values in 1 click.
  - **Expand Fullscreen Modal** (for `layouts` and `pages` categories): Lets developers inspect full-width templates comfortably.
- **Interactive Controls Bar**:
  - Driven declaratively by each module's `controls: PreviewControl[]` definition (segmented choices, boolean switches, selects).
  - Updating any control updates the live React preview immediately without page reload.
- **Logic / Architecture Module Previews**:
  - Non-visual modules (RBAC engine, Backend middleware, Typed API client, Form validation) still have **real interactive sandboxes** (e.g., clickable HTTP request simulator, live permission matrix check, validation JSON output) rather than static diagrams or dead boxes.

### 4.2 Multi-Framework Code Panel
Positioned directly below (or side-by-side on ultra-wide screens if toggled, defaulting to stacked full-width for readable code without horizontal cramping):
- **Stack Tab Bar**: Shows only stacks supported by that module, with clean stack icons/labels. Defaults to the user's global `preferredStack` if supported, else the module's first stack.
- **Multi-File Sub-Tabs**: When a stack snippet consists of multiple files (e.g., NestJS `permissions.decorator.ts` + `permissions.guard.ts`, or Next.js `middleware.ts` + `lib/rbac.ts`), displays compact filename pills above the code viewport.
- **Meta & Dependency Strip**:
  - Displays either a `Zero dependencies` badge or a copyable install snippet (e.g., `npm install lucide-react`).
  - Displays a 1-line idiomatic placement note (e.g., `Drop into src/components/ui/button.tsx`).
- **Syntax Highlighting**:
  - Powered by `prism-react-renderer` using custom Light & Dark themes tuned to match the neutral zinc docs palette (high legibility, muted punctuation, crisp keywords/strings).
  - Register a lightweight custom Prism grammar for `prisma` so `.prisma` schema files highlight cleanly.
  - Optional line numbers toggle and clean horizontal scroll for long lines.
- **1-Click Copy**:
  - Copies active file (plus a "Copy All Files" button when multiple files exist in a stack).
  - Visual confirmation: swaps `Copy` icon to emerald `Check` + `"Copied"` text for `2000ms`, with accessible `aria-live="polite"` status announcement.

### 4.3 Interactive RBAC Studio & Code Generator (`/studio/rbac`)
A flagship utility page organized into a clean 2-region workspace (Configuration + Live Tester on top/left, Generated Multi-Stack Code below/right):

1. **Preset Loader & Config Toolbar**:
   - Starter presets:
     - **SaaS Multi-Tenant** (`owner`, `admin`, `member`, `viewer` × `users`, `projects`, `billing`, `settings` × `create`, `read`, `update`, `delete`)
     - **Content CMS** (`admin`, `editor`, `author`, `viewer` × `posts`, `media`, `comments`, `users` × `create`, `read`, `update`, `delete`, `publish`)
     - **Internal Ops** (`admin`, `operator`, `auditor` × `records`, `exports`, `webhooks`, `audit_logs` × `read`, `write`, `execute`, `delete`)
   - **Export JSON** / **Reset to Preset** actions.

2. **Interactive Role × Resource × Action Matrix**:
   - **Manage Roles**: Add new role (auto-slugified, duplicate-checked), optional `inheritsFrom` parent role dropdown, delete role (prevent deleting last remaining role).
   - **Manage Resources & Actions**: Inline `+ Add resource` and `+ Add action` inputs with removable pill chips.
   - **Permission Grid**:
     - Select active Role tab (or toggle "All Roles Matrix" view).
     - Grid of `Resources` (rows) × `Actions` (columns) with crisp checkboxes, row-level "Toggle all" and column-level "Toggle all" helpers.
     - Inherited permissions (when `inheritsFrom` is set) appear clearly indicated (checked + subtle `inherited` badge) so developers understand effective permissions immediately.

3. **Live `can()` Permission Tester**:
   - Interactive bar with selectors: `can(` **[Role ▾]** `,` **[Action ▾]** `,` **[Resource ▾]** `)`
   - Instant verdict badge: `ALLOWED` (emerald) or `DENIED` (red).
   - Trace readout explaining *why*: e.g., `"Allowed directly on role 'admin' for billing:update"`, `"Allowed via inheritance: admin → member → projects:read"`, or `"Denied: 'viewer' has [read] on 'billing', missing 'delete'"`.

4. **Real-Time Multi-Stack Code Generator**:
   - Pure deterministic generator functions `generateRbacFiles(config: RbacConfig, stack: RbacStackId): CodeFile[]` that recompute synchronously on every matrix edit.
   - Supported generator tabs (all 8 stacks):
     1. **Plain TS** (`rbac.ts`): Strict union types (`Role`, `Resource`, `Action`), `ROLE_INHERITANCE`, `ROLE_PERMISSIONS`, `can()`, `getEffectivePermissions()`, `assertCan()`.
     2. **React** (`rbac.tsx`): Imports/embeds the permission matrix + `RbacProvider`, `usePermission()`, and `<Can action resource fallback>` component.
     3. **Next.js** (`lib/rbac.ts`, `middleware.ts`): Server-safe `requirePermission()` for Server Components / Server Actions + App Router `middleware.ts` route protection map.
     4. **Vue 3** (`composables/useRbac.ts`, `directives/vCan.ts`): `provide`/`inject` Composition API composable + `v-can` directive.
     5. **Angular** (`rbac.service.ts`, `has-permission.directive.ts`, `permission.guard.ts`): Angular 19+ signal-based `RbacService`, standalone `*hasPermission` structural directive, and functional `permissionGuard(action, resource): CanActivateFn`.
     6. **Express** (`rbac.middleware.ts`): Typed `requirePermission(action, resource)` Express middleware returning `401` (unauthenticated) or `403` (forbidden with missing permission detail).
     7. **NestJS** (`permissions.decorator.ts`, `permissions.guard.ts`): `@RequirePermissions({ action, resource })` metadata decorator + `PermissionsGuard` implementing `CanActivate` via `Reflector`.
     8. **Prisma** (`schema.prisma`, `prisma/seed-rbac.ts`): Normalized `Role`, `Permission`, `RolePermission`, `UserRole` models + runnable TypeScript seed script pre-populated with the exact roles, resources, and grants configured in the matrix.

### 4.4 Interactive Design Token & Style Playground (`/studio/tokens`)
Two dedicated tabs sharing a consistent split layout (Controls Panel + Live Preview + Multi-Stack Code Export):

1. **Tab 1 — Shadow & Elevation Studio (`?tab=shadows`)**:
   - **Presets**: `Hairline Crisp`, `Card Subtle`, `Linear Elevated`, `Floating Popover`, `Modal Deep`, `Inset Field`.
   - **Multi-Layer Editor (1–4 layers)**:
     - Add/remove/toggle individual shadow layers.
     - Controls per layer: `Offset X` (`-32` to `32px`), `Offset Y` (`-32` to `64px`), `Blur` (`0` to `120px`), `Spread` (`-24` to `32px`), `Opacity` (`0` to `100%`), `Color` (neutral ink hex picker), `Inset` switch.
     - Token name input (e.g., `shadow-elevated`).
   - **Live Preview Stage**:
     - Light/Dark canvas toggle, preview target selector (`Card`, `Button`, `Input`, `Dialog`), optional 1px hairline border toggle.
   - **Live Code Export**:
     - `CSS` (CSS custom property + utility class), `Tailwind` (Tailwind v4 `@theme` variable + arbitrary `shadow-[...]` class), `React`, `Vue 3`, `Angular`.

2. **Tab 2 — Button Style Playground (`?tab=buttons`)**:
   - **Live Customizer Controls**:
     - Variant (`primary`, `secondary`, `outline`, `ghost`, `destructive`)
     - Size (`sm`, `md`, `lg`)
     - Radius (`none`, `sm`, `md`, `lg`, `full`)
     - Elevation (`none`, `subtle`, `elevated`)
     - Icon (`none`, `leading`, `trailing`, `icon-only`)
     - State (`default`, `loading`, `disabled`)
     - Label text input
   - **Live Preview Stage**:
     - Real interactive button rendered on switchable Light/Dark surface (hover, active press, and Tab focus-ring testable live).
   - **Live Code Export**:
     - `HTML / CSS`, `Tailwind`, `React`, `Next.js`, `Vue 3`, `Angular`.

---

## 5. Technical Architecture (React + Vite + TypeScript + Tailwind SPA)

### Core Tech Stack
- **Build & Runtime**: Vite 6+ with `@vitejs/plugin-react`, React 19, TypeScript 5.x (`strict: true`).
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` plugin) using CSS-first `@theme inline` tokens and native CSS custom properties.
- **Routing**: `react-router-dom` v7.
- **Icons**: `lucide-react` (consistent `strokeWidth={1.75}` / `1.5`, 14–18px sizing).
- **Syntax Highlighting**: `prism-react-renderer` (synchronous, lightweight, no WASM overhead) + custom `prisma` grammar extension.
- **Class Utilities**: `clsx` + `tailwind-merge` via `src/lib/cn.ts`.
- **State Management**: Lightweight React Contexts (`ThemeContext`, `StackPreferenceContext`, `CommandPaletteContext`) + local component state + URL query params (`useSearchParams`). No Redux/Zustand overhead required.

### Recommended Directory Structure

```text
C:\Users\rafae\.t3\projects\website-scaffolding\
├── index.html                          # Fonts + inline anti-FOUC theme boot script
├── package.json
├── tsconfig.json                       # Strict TS + "@/*" path alias
├── vite.config.ts                      # React + @tailwindcss/vite + "@" alias
├── docs/
│   └── BLUEPRINT.md                    # This blueprint
└── src/
    ├── main.tsx                        # App bootstrap & BrowserRouter
    ├── App.tsx                         # Route definitions & global providers
    ├── styles/
    │   └── index.css                   # @import "tailwindcss", @theme inline, :root/.dark tokens
    ├── context/
    │   ├── ThemeContext.tsx            # light | dark | system persistence
    │   ├── StackPreferenceContext.tsx  # preferred default code stack (localStorage)
    │   └── CommandPaletteContext.tsx   # Cmd+K / Ctrl+K global modal state
    ├── lib/
    │   ├── cn.ts                       # clsx + tailwind-merge helper
    │   ├── clipboard.ts                # Clipboard API with fallback
    │   ├── prism-setup.ts              # prism-react-renderer theme + Prisma grammar
    │   └── search.ts                   # Fast client-side scoring search for catalog & Cmd+K
    ├── components/
    │   ├── ui/                         # Internal app UI primitives (Button, Badge, Card, Input,
    │   │                               # Select, Switch, Slider, Tabs, Dialog, Kbd, CopyButton)
    │   ├── layout/                     # AppShell, TopNavbar, SidebarNav, MobileNav,
    │   │                               # CommandPalette, Footer
    │   └── module/                     # ModuleCard, PreviewStage, ControlBar, CodePanel,
    │                                   # StackBadge, StackFilterBar
    ├── registry/
    │   ├── types.ts                    # Core TypeScript data model (extensible contract)
    │   ├── stacks.ts                   # Metadata for all 10 stacks
    │   ├── categories.ts               # Metadata for all 6 categories
    │   ├── index.ts                    # Unified registry array + lookup/filter helpers
    │   ├── previews/                   # Live interactive React preview components per module
    │   │   ├── index.ts                # Lazy or mapped slug -> PreviewComponent registry
    │   │   ├── tokens/
    │   │   ├── components/
    │   │   ├── layouts/
    │   │   ├── pages/
    │   │   ├── rbac/
    │   │   └── utilities/
    │   └── modules/                    # Structured module metadata + idiomatic multi-stack code
    │       ├── tokens/                 # button-styles.ts, shadow-elevation.ts, surface-glass-rings.ts
    │       ├── components/             # inputs-form-controls.ts, cards.ts, badges-status-pills.ts, ...
    │       ├── layouts/                # navbar-templates.ts, sidebar-shell.ts, auth-split-layout.ts, ...
    │       ├── pages/                  # login-page.ts, register-page.ts, forgot-reset-password.ts, ...
    │       ├── rbac/                   # rbac-permission-engine.ts, route-component-guards.ts, ...
    │       └── utilities/              # typed-api-client.ts, form-validation.ts, dark-mode-manager.ts
    ├── features/
    │   ├── rbac-studio/
    │   │   ├── types.ts                # RbacConfig, RbacRole, EvaluationResult
    │   │   ├── presets.ts              # SaaS, CMS, Internal Ops presets
    │   │   ├── evaluator.ts            # Effective permissions + inheritance + trace explanation
    │   │   ├── generators/             # Pure code generators (ts, react, nextjs, vue, angular,
    │   │   │                           # express, nestjs, prisma) + index.ts
    │   │   ├── RbacMatrix.tsx
    │   │   ├── RbacTester.tsx
    │   │   └── RbacCodeOutput.tsx
    │   └── token-studio/
    │       ├── shadow-types.ts
    │       ├── shadow-presets.ts
    │       ├── shadow-generators.ts    # CSS, Tailwind, React, Vue, Angular generators
    │       ├── ShadowPlayground.tsx
    │       ├── button-types.ts
    │       ├── button-generators.ts    # HTML/CSS, Tailwind, React, Next.js, Vue, Angular generators
    │       └── ButtonPlayground.tsx
    └── pages/
        ├── HomePage.tsx
        ├── CatalogPage.tsx
        ├── ModuleDetailPage.tsx
        ├── TemplatesPage.tsx
        ├── RbacStudioPage.tsx
        ├── TokenStudioPage.tsx
        └── NotFoundPage.tsx
```

---

### Extensible Module Registry Data Model (`src/registry/types.ts`)

Design the registry so adding a new module or a new target stack requires **zero changes to routing, search, catalog filtering, or code-viewer components**:

```ts
export type StackId =
  | 'react'
  | 'nextjs'
  | 'vue'
  | 'angular'
  | 'html-css'
  | 'js'
  | 'ts'
  | 'express'
  | 'nestjs'
  | 'prisma';

export type CategoryId =
  | 'tokens'
  | 'components'
  | 'layouts'
  | 'pages'
  | 'rbac'
  | 'utilities';

export type CodeLanguage =
  | 'tsx'
  | 'ts'
  | 'jsx'
  | 'js'
  | 'html'
  | 'css'
  | 'vue'
  | 'prisma'
  | 'bash'
  | 'json';

export interface StackMeta {
  id: StackId;
  label: string;
  shortLabel: string;
  group: 'frontend' | 'core' | 'backend';
  accentClass: string; // Subtle neutral/muted pill accent
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  iconName: string; // Lucide icon key
  order: number;
}

export interface CodeFile {
  filename: string;        // e.g. "permissions.guard.ts"
  language: CodeLanguage;
  code: string;
}

export interface FrameworkSnippet {
  stack: StackId;
  dependencies?: string[]; // e.g. ["lucide-react"] — omitted or [] means zero dependencies
  installCmd?: string;     // e.g. "npm install lucide-react"
  notes?: string;          // Short 1-sentence placement/integration tip
  files: CodeFile[];
}

export type PreviewControl =
  | {
      type: 'select' | 'segmented';
      key: string;
      label: string;
      defaultValue: string;
      options: { label: string; value: string }[];
    }
  | {
      type: 'boolean';
      key: string;
      label: string;
      defaultValue: boolean;
    };

export interface PreviewProps {
  values: Record<string, string | boolean>;
  theme: 'light' | 'dark';
}

export interface ModuleDefinition {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: CategoryId;
  tags: string[];
  featured?: boolean;
  isTemplate?: boolean;         // Appears in /templates gallery
  defaultViewport?: 'desktop' | 'tablet' | 'mobile';
  supportsViewportSwitch?: boolean; // True for UI/layouts/pages; false for pure logic testers
  controls: PreviewControl[];
  snippets: FrameworkSnippet[];
  relatedSlugs?: string[];
}
```

#### Extensibility Contract
- **Adding a new module (3 steps)**:
  1. Create `src/registry/modules/<category>/<slug>.ts` exporting a `ModuleDefinition`.
  2. Create its interactive preview component in `src/registry/previews/<category>/<Slug>Preview.tsx` and register it in `src/registry/previews/index.ts`.
  3. Add the module to `ALL_MODULES` in `src/registry/index.ts`. Catalog, sidebar, `⌘K` search, `/templates` (if `isTemplate: true`), and `/modules/:slug` update automatically.
- **Adding a new framework stack (2 steps)**:
  1. Add the new `StackId` union member and `StackMeta` entry in `src/registry/stacks.ts`.
  2. Attach `FrameworkSnippet` entries for that stack to any relevant modules.

---

### Design System Tokens (`src/styles/index.css`)

Follow a crisp, monochrome-first zinc palette with ultra-subtle surfaces and 1px hairline borders — zero gaudy gradients or visual clutter:

#### Typography
- **UI Sans**: `'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif`
- **Code Mono**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Scale & Rhythm**:
  - Page H1: `text-3xl sm:text-4xl font-semibold tracking-[-0.025em]`
  - Section H2: `text-lg font-semibold tracking-[-0.015em]`
  - Body: `text-sm leading-6 text-muted-foreground`
  - Technical labels / badges / kbd: `font-mono text-[11px] tracking-tight`
  - Numbers in sliders/counts: `tabular-nums`

#### Color Tokens (`:root` Light & `.dark` Dark)

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--bg);
  --color-foreground: var(--fg);
  --color-surface: var(--surface);
  --color-surface-subtle: var(--surface-subtle);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-fg);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-fg);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-fg);
  --color-code-bg: var(--code-bg);
  --color-ring: var(--ring);
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

:root {
  --bg: #ffffff;
  --fg: #09090b;
  --surface: #ffffff;
  --surface-subtle: #fafafa;
  --border: #e4e4e7;
  --border-strong: #d4d4d8;
  --muted: #f4f4f5;
  --muted-fg: #52525b;
  --primary: #09090b;
  --primary-fg: #fafafa;
  --accent: #2563eb;
  --accent-fg: #ffffff;
  --code-bg: #fafafa;
  --ring: #18181b;
}

.dark {
  --bg: #09090b;
  --fg: #fafafa;
  --surface: #111113;
  --surface-subtle: #141417;
  --border: #27272a;
  --border-strong: #3f3f46;
  --muted: #18181b;
  --muted-fg: #a1a1aa;
  --primary: #fafafa;
  --primary-fg: #09090b;
  --accent: #3b82f6;
  --accent-fg: #ffffff;
  --code-bg: #0d0d10;
  --ring: #d4d4d8;
}
```

#### Visual Discipline Rules
- **Hairline Borders**: Use `1px solid var(--border)` (`border-border`) as the primary structural separator instead of heavy drop shadows.
- **Restrained Radii**: `rounded-md` (`6px`) for buttons/inputs/pills, `rounded-lg` (`8px`) for cards and code blocks, `rounded-xl` (`12px`) for modals and preview stages.
- **Scoped Preview Isolation**: Provide `.preview-light` and `.preview-dark` utility classes that re-declare the exact `:root` / `.dark` CSS variables on the preview container so toggling preview theme works reliably inside both Light and Dark app modes.
- **Accessible Focus States**: Every interactive button, tab, checkbox, and input uses `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`.

---

## 6. Verification & Quality Criteria for Implementation

Before considering the implementation complete, the implementation agent must verify every item below:

### Build & Type Safety
- [ ] `npx tsc --noEmit` exits with `0` errors under TypeScript `strict: true`.
- [ ] `npm run build` completes cleanly with zero unresolved imports or Vite bundling warnings.
- [ ] Zero console errors or unhandled React warnings at runtime across all routes.

### Registry & Content Completeness
- [ ] All **27 modules** across all **6 categories** exist in `src/registry/index.ts` with unique slugs and valid preview components mapped in `src/registry/previews/index.ts`.
- [ ] All **10 target stacks** (`react`, `nextjs`, `vue`, `angular`, `html-css`, `js`, `ts`, `express`, `nestjs`, `prisma`) are represented with authentic, idiomatic, non-placeholder code snippets.
- [ ] Every module's `snippets` array has at least one non-empty `CodeFile` per declared stack.

### Interactive Flow Verification
- [ ] **Navigation & Search**: `Ctrl+K` / `Cmd+K` opens the Command Palette, filters modules/studios instantaneously, navigates via keyboard (`↑`/`↓`/`Enter`), and closes on `Esc`.
- [ ] **Catalog Filtering**: Category sidebar, stack filter pills, and text search compose cleanly and reflect in URL query parameters.
- [ ] **Preferred Stack Persistence**: Changing the default stack in the header persists across reload (`localStorage`) and automatically pre-selects that stack on module detail pages where available.
- [ ] **Module Detail Stage**: Toggling preview controls updates the live preview; viewport toggle (`Desktop` / `Tablet` / `Mobile`) resizes the stage; preview surface theme (`Light` / `Dark`) updates independently of outer app theme; Copy button copies exact code and shows `"Copied"` confirmation.
- [ ] **RBAC Studio (`/studio/rbac`)**: Switching presets updates the matrix; adding/removing a role, resource, or action updates both the live `can()` tester and all 8 generated code tabs (`Plain TS`, `React`, `Next.js`, `Vue 3`, `Angular`, `Express`, `NestJS`, `Prisma`) immediately; role inheritance evaluates accurately.
- [ ] **Token Studio (`/studio/tokens`)**: Tweaking shadow layers/presets and button variant/size/radius/icon/state controls updates both live previews and all generated framework code tabs immediately.
- [ ] **Theme & Responsiveness**: Full Light and Dark mode parity with legible contrast on every surface, code block, and interactive preview; zero horizontal page overflow at desktop (`1440px`), tablet (`768px`), and mobile (`375px`).
