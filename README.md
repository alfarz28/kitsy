<img src="assets/icon.svg" width="64" height="64" alt="">

# Kitsy

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/alfarz28/Kitsy?style=flat&logo=github)](https://github.com/alfarz28/Kitsy/stargazers)

An open-source catalog of 31 production-ready UI, layout, page, RBAC and utility modules, a documentation section, a charts showcase and a project and route starter. Every module has a live, interactive preview and copy-paste code for each stack it supports: React, Next.js, Vue, Angular, HTML/CSS, Plain JS, Plain TS, Express, NestJS and Prisma.

Repository: [github.com/alfarz28/Kitsy](https://github.com/alfarz28/Kitsy). Created in [T3 Code](https://t3.codes). Architecture notes are in [docs/BLUEPRINT.md](docs/BLUEPRINT.md) (historical design docs in `docs/` keep the project's earlier working name).

## Run it

Requires Node 20.19+ (or 22.12+).

```bash
git clone https://github.com/alfarz28/Kitsy.git
cd Kitsy
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/
npm run typecheck  # tsc --noEmit only
npm test           # Vitest: registry integrity, generators, docs, OAuth flow, preview and page render smoke tests
```

## What's inside

| Route | What it is |
| --- | --- |
| `/` | Home: live module showcase, stack ecosystem strip, six scaffolding paths, feature walkthrough, studios and the stack coverage table |
| `/modules` | Catalog filtered by `?category=`, `?stack=` and `?q=` |
| `/docs` and `/docs/:slug` | Documentation in a three-column layout: Introduction, `installation`, `responsive-breakpoints`, `google-oauth`, `rbac`, `theming`. Each page has Copy Page (clean Markdown), previous/next buttons and an On This Page table of contents with scroll-spy |
| `/modules/:slug` | Module page in the same docs layout: live preview (viewport + light/dark surface + controls), the code panel and an On This Page column |
| `/charts` | Charts showcase: area, bar, line and donut charts with range, series and grid toggles, plus the `charts-analytics` code tabs |
| `/templates` | Gallery of layout and page templates, filterable by stack and kind |
| `/studio/starter` | Project & Route Starter: pick React (Vite + React Router v7), Next.js App Router, Vue 3 or Angular, toggle TS/JS, Tailwind, auth guard, layout shell and lazy loading, edit the route list, preview the folder tree, route map and nav, and copy the generated files. Accepts `?preset=saas\|marketing\|admin\|blank` and `?framework=react\|nextjs\|vue\|angular` |
| `/studio/rbac` | RBAC Studio: role matrix with inheritance, 4 presets, `can()` tester with a trace, code export for 8 stacks |
| `/studio/tokens?tab=shadows` and `?tab=buttons` | Token Studio: shadow and button playgrounds with CSS, Tailwind, React, Vue and Angular output |

Press Ctrl+K (Cmd+K on macOS) anywhere, or click **Search documentation...** in the header, for the command palette: it searches doc pages, modules, studios and pages. The Default Stack selector (docs sidebar and mobile menu) is remembered and opens the matching code tab on every module.

## Project layout

```
src/
  registry/
    types.ts              ModuleDefinition, FrameworkSnippet, PreviewControl...
    stacks.ts             The 10 stacks
    categories.ts         The 6 categories
    snippet-loader.ts     Loads snippet files from disk as raw strings
    index.ts              ALL_MODULES plus lookup and filter helpers
    modules/<category>/<slug>.ts      One definition per module
    snippets/<slug>/<stack>/<path>    The code people copy, as real files
    previews/<category>/<Name>Preview.tsx and previews/index.ts (slug -> component)
  features/
    route-starter/        Route list types and presets, per-framework generators (generators/*.ts), editor and previews
    rbac-studio/          Evaluator, presets, matrix UI, code generators (generators/*.ts)
    token-studio/         Shadow and button playgrounds plus their generators
    home/                 Scaffolding paths data, home page sections and GSAP motion hooks
    docs/                 Doc pages as block data (content/*.ts), Markdown export, TOC and inline parser
    charts/               SVG scales, curves and arcs, sample datasets and ChartCard
    breakpoints/          Tier table, fluid type helpers and the Screen Breakdown Inspector
    oauth/                Google OAuth flow data (state, PKCE via Web Crypto) and the flow stepper
  config/site.ts          SITE_CONFIG: GitHub repo, Buy Me a Coffee URL, star fallback
  components/             App shell, UI primitives (including the custom Select), code panel, preview stage,
                          docs/ (DocsLayout, DocsSidebar, OnThisPage, SupportCard) and site/ (GitHub stars, Buy Me a Coffee)
  assets/logos/           The 10 stack logos as local SVGs (sources and licenses in its README)
  lib/smooth-scroll.ts    Lenis + GSAP ScrollTrigger setup, scroll lock and route reset
  pages/                  Route components
  styles/index.css        Tailwind v4 theme tokens (light, dark and isolated preview surfaces)
```

Snippets are plain files, not strings in TypeScript, so the code you see is exactly what is on disk and needs no escaping. They are loaded with `import.meta.glob(..., { query: '?raw' })` and excluded from the app's own typecheck (they import packages this app does not install). The test suite parses every TS, TSX, JS and Vue script block instead.

## Add a module

1. **Write the snippets.** Create `src/registry/snippets/<slug>/<stack>/<file>` for each stack. Nested paths are kept as display names, for example `snippets/my-module/nextjs/app/settings/page.tsx` shows as `app/settings/page.tsx`. The language comes from the extension.
2. **Define the module** in `src/registry/modules/<category>/<slug>.ts`:

   ```ts
   import type { ModuleDefinition } from '../../types';
   import { snippet } from '../../snippet-loader';

   const slug = 'my-module';

   const myModule: ModuleDefinition = {
     slug,
     title: 'My Module',
     summary: 'One line for cards and search.',
     description: 'A paragraph for the module page.',
     category: 'components',
     tags: ['keyword'],
     supportsViewportSwitch: true,
     controls: [{ type: 'boolean', key: 'compact', label: 'Compact', defaultValue: false }],
     snippets: [
       snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Shown under the code.' }),
       snippet(slug, 'html-css', { order: ['index.html', 'styles.css'] }),
     ],
     relatedSlugs: ['cards'],
   };

   export default myModule;
   ```

   `dependencies` becomes the install command automatically; leave it out and the panel shows "Zero dependencies". `order` lists files to show first.
3. **Build the preview** in `src/registry/previews/<category>/MyModulePreview.tsx`. It receives `{ values, theme }`, where `values` holds the current control values. Use theme tokens (`bg-surface`, `text-muted-foreground`, `border-border`) rather than `dark:` variants so the preview's own Light/Dark toggle works, and container queries (`@md:`, `@2xl:`) rather than viewport breakpoints so the Desktop/Tablet/Mobile switch works. Shared bits live in `previews/kit.tsx`.
4. **Register it** by importing the definition into `ALL_MODULES` in `src/registry/index.ts` and adding the preview to `PREVIEWS` in `src/registry/previews/index.ts`.
5. **Run `npm test`.** It fails on missing previews, empty or unparseable snippets, snippet folders without a module, files named in `order` that do not exist, and unknown `relatedSlugs`. The module count assertion in `registry.test.ts` also needs updating.

Set `isTemplate: true` to list a layout or page in `/templates`.

## Add a stack

Add the id to `StackId` in `src/registry/types.ts`, describe it in `src/registry/stacks.ts`, and map any new file extension in `EXTENSION_LANGUAGE` in `snippet-loader.ts` (plus a Prism grammar in `src/lib/prism-setup.ts` if Prism does not ship one). `.scss` is mapped this way, with a small Sass grammar that extends CSS; `env.example` files highlight as shell. To include it in RBAC Studio exports, add a generator under `src/features/rbac-studio/generators/` and register it in `generators/index.ts` and `RBAC_STACKS`.

## Notes

- Preview data such as names, prices and metrics is placeholder content, labelled as such in the UI.
- The RBAC Permission Engine module's TypeScript-family snippets are produced by the RBAC Studio generator from the SaaS preset, so the module page and the studio cannot drift apart.
- The Project Setup & Route List module's React, Next.js, Vue and Angular tabs come from the Route Starter generator (SaaS preset), for the same reason.

## Smooth scrolling and motion

`SmoothScrollProvider` (in the app shell) starts [Lenis](https://github.com/darkroomengineering/lenis) and drives it from the GSAP ticker, so `ScrollTrigger` always reads the smoothed position. It is skipped entirely when `prefers-reduced-motion: reduce` is set, and the home page's GSAP entrance, reveal and path-switch animations are skipped too. The command palette and drawers call `lockScroll()` from `src/lib/smooth-scroll.ts`, which pauses Lenis and the body scroll until every open overlay is closed. Each route change jumps to the top and refreshes ScrollTrigger. Nested scroll areas (code panels, dropdown menus, drawers) keep native scrolling; mark new ones with `data-lenis-prevent` if they should never be smoothed. All of this is guarded so server rendering and the Vitest node environment never touch `window`.

## Dropdowns

Every dropdown in the app uses `Select` from `src/components/ui/Select.tsx` instead of a native `<select>`: a select-only combobox with a listbox rendered in a portal, positioned from the trigger and flipped above it when there is no room below. It supports leading icons (`StackIcon`), option groups, descriptions, type-ahead, Arrow/Home/End/PageUp/PageDown, Enter/Space to pick and Escape/Tab/outside click to close. Inside a preview surface it copies the `preview-light` or `preview-dark` class onto the menu so the portal keeps the preview's theme. Native selects remain only inside a few module previews, where they are the content being demonstrated.

## Site config: GitHub stars and Buy Me a Coffee

The header shows a GitHub button with a live star count and a Buy me a coffee button; the docs pages repeat the coffee link in a Support Kitsy card. Both read `src/config/site.ts`:

```ts
export const SITE_CONFIG = {
  name: 'Kitsy',
  githubRepo: 'alfarz28/Kitsy',                    // owner/name, used for the API call
  githubUrl: 'https://github.com/alfarz28/Kitsy',
  buyMeACoffeeUrl: 'https://buymeacoffee.com/alfarz28', // change the handle any time
  fallbackStars: null as number | null,
};
```

The star count comes from `https://api.github.com/repos/alfarz28/Kitsy`, is cached in `sessionStorage` for an hour, and the request is aborted on unmount. Only the real count is shown: while it is zero, or when the request fails (offline, rate limit, repo not public yet), the button reads **Star** instead of a number. Set `fallbackStars` to a real number if you want one shown when GitHub cannot be reached. If you fork Kitsy, point these three values at your own repository and page.

## Docs

Doc pages live in `src/features/docs/content/*.ts` as typed blocks (`h2`, `h3`, `p`, `list`, `steps`, `checklist`, `table`, `callout`, `code` with tabs, `snippets` from a module, and `demo`). The same data renders the page, builds the On This Page list and produces the Markdown that **Copy Page** puts on the clipboard (relative links become absolute). Inline text supports `**bold**`, backtick code and `[label](/path)` links. To add a page, write a `DocPage` and add it to `DOC_PAGES` in `src/features/docs/pages.ts`; the sidebar, pagination, command palette and tests pick it up. `docs.test.ts` checks unique heading ids, Markdown output and that every internal link points to a real route or module.

## Modules added in V3

| Module | Category | Stacks |
| --- | --- | --- |
| `charts-analytics` | Components | React, Next.js, Vue, Angular, HTML/CSS, JS, TS |
| `responsive-breakpoints` | Tokens | HTML/CSS (`_breakpoints.scss`, `main.scss`, `breakpoints.css`), React, Next.js, Vue, Angular, TS |
| `google-oauth-setup` | RBAC (`rbac`) | Next.js, React, Express, NestJS, Vue, Angular, Prisma, TS |

- **Charts** use no chart library: plain SVG themed by `--chart-1` to `--chart-5`, with pointer and arrow-key tooltips and a visually hidden data table. Preview data is labelled as sample data.
- **Responsive breakpoints** define six tiers (xs below 640, sm 640, md 768, lg 1024, xl 1280, 2xl 1536) with columns, gutters, container widths and fluid `clamp()` type. The SCSS compiles with Dart Sass (`up`, `down`, `between`, `only`, `container-up`, `fluid()`, `container`, `grid`, `span`).
- **Google OAuth** runs the authorization code flow on the server with `state`, PKCE (S256), id_token verification through `jose` and an HttpOnly session cookie. Frontend tabs only link to the backend and show errors, because a Google web client needs the client secret for the code exchange. The preview steps through the five hops with state and verifier generated by Web Crypto in the browser.

## Home hero

The home page opens with `InteractiveStackHero` (`src/components/home/`): five layers (Design Tokens, UI Primitives, Layouts & Routes, Auth & RBAC, Multi-Stack Output) that auto-advance every 4.2s with a pause button, and a 3D stack you can click. The 3D stack (`StackCanvas3D.tsx`) uses Three.js with an orthographic isometric camera, extruded rounded slabs, edge lines, `THREE.Points` dot grids, raycast hover and click, a small pointer tilt and GSAP lift and glow tweens. Its colors come from the `--stack-accent` and `--border-strong` tokens and update when the theme changes. It is loaded as a separate chunk only after the browser shows it supports WebGL; the server render, tests, and browsers without WebGL get the SVG version (`IsometricStack.tsx`), which has the same interactions. Callout numbers are read from the registry and presets. With reduced motion, autoplay, bobbing and tilt are off.

## Deploy

Kitsy is a static Vite SPA and ships with ready-to-use configs for the main hosting providers:

- **Vercel**: Import the repo in Vercel and deploy directly. `vercel.json` handles SPA rewrites (`/(.*) -> /index.html`) and immutable asset caching.
- **Netlify / Cloudflare Pages**: Build command `npm run build`, publish directory `dist`. `public/_redirects` handles SPA client-side routing (`/* /index.html 200`).
- **GitHub Pages**: Go to **Settings -> Pages -> Source** and select **GitHub Actions**. `.github/workflows/deploy-pages.yml` automatically builds with `VITE_BASE_PATH=/<repo>/`, adds a `404.html` SPA fallback, and publishes on every push to `main`.
- **CI**: `.github/workflows/ci.yml` runs typecheck, tests, and production build on every push and pull request to `main`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, how to add modules, stacks and doc pages, and the pull request checklist.

## License

Kitsy is released under the [MIT License](LICENSE). Copyright (c) 2026 alfarz28.
