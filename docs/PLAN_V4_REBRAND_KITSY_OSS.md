# Kitsy Rebrand & Open-Source Repo Readiness Plan (V4)

> **Target Workspace**: `C:\Users\rafae\.t3\projects\website-scaffolding`
> **Execution Order**: Run after `docs/PLAN_V2.md` and `docs/PLAN_V3_DOCS_CHARTS_OAUTH.md` complete.
> **Brand & Repo Identity**:
> - **Brand Name**: `Kitsy`
> - **npm Package Name**: `kitsy`
> - **GitHub Owner / Repo**: `alfarz28/Kitsy` (`https://github.com/alfarz28/Kitsy`)
> - **License**: MIT License (Copyright 2026 `alfarz28`)

---

## 1. Rebrand All App References (`Baseframe` -> `Kitsy`)

Perform a complete, case-aware audit across the entire workspace (`package.json`, `index.html`, `src/`, `README.md`, `public/`, `assets/`):

1. **`package.json`**:
   - Change `"name": "baseframe"` -> `"name": "kitsy"`.
   - Add `"license": "MIT"`, `"description"`, and `"repository": { "type": "git", "url": "https://github.com/alfarz28/Kitsy.git" }`.
2. **`index.html`**:
   - Update `<title>` and meta description / Open Graph tags to **Kitsy**.
3. **`src/config/site.ts`**:
   - Set:
     - `name: 'Kitsy'`
     - `githubRepo: 'alfarz28/Kitsy'`
     - `githubUrl: 'https://github.com/alfarz28/Kitsy'`
     - `buyMeACoffeeUrl: 'https://buymeacoffee.com/alfarz28'` (with a clear comment noting the owner can change the Buy Me a Coffee handle anytime)
     - `fallbackStars: 0` (or clean display of live GitHub star count when available, without faking inflated numbers on a brand-new repo — e.g. show live count from GitHub API, and if `0` or offline show `Star` or the real returned count!).
4. **Logo, Navbar, Footer & Page Titles**:
   - Update `src/components/ui/Logo.tsx`, `TopNavbar.tsx`, `Footer.tsx`, `usePageTitle.ts` (`… — Kitsy`), and `CommandPalette.tsx` to display **Kitsy**.
   - Update `localStorage` keys if any are prefixed with `baseframe:` -> `kitsy:` (e.g. `kitsy:theme`, `kitsy:preferred-stack`).
5. **Landing Page, Docs, Studios & Registry Copy**:
   - Replace every remaining `Baseframe` / `baseframe` / `baseframe.dev` string in `HomePage.tsx`, `DocsLayout.tsx`, all `/docs/*` pages (Introduction, Installation, Responsive Breakpoints, Google OAuth, RBAC Guide, Theming), `RbacStudio`, `TokenStudio`, `RouteStarterStudio`, and module descriptions/previews with **Kitsy** (`kitsy.dev` where a domain placeholder is shown).
   - Keep `docs/BLUEPRINT.md`, `docs/PLAN_V2.md`, `docs/PLAN_V3_DOCS_CHARTS_OAUTH.md` untouched as historical design docs (only update active app code, tests, and `README.md`).

---

## 2. Open-Source Repository Files

Create clean, standard open-source files at the repository root:

1. **`LICENSE`**:
   - Standard **MIT License** text with `Copyright (c) 2026 alfarz28`.
2. **`CONTRIBUTING.md`**:
   - Concise contributor guide explaining how to run Kitsy locally (`npm install`, `npm run dev`, `npm test`, `npm run build`), how to add a new module or stack snippet, code style expectations, and PR checklist.
3. **`.gitignore` check**:
   - Verify `.gitignore` cleanly ignores `node_modules/`, `dist/`, `.env`, `.env.local`, `.DS_Store`, `*.log`, and editor temp files.
4. **`README.md`**:
   - Update title, logo/badges (MIT License badge, GitHub stars badge for `alfarz28/Kitsy`), description, routes (`/`, `/docs`, `/modules`, `/templates`, `/charts`, `/studio/starter`, `/studio/rbac`, `/studio/tokens`), local dev instructions, adding modules/stacks guide, and license section referencing `LICENSE`.

---

## 3. Verification
1. Grep `src/`, `index.html`, `package.json`, and `README.md` for `baseframe` (case-insensitive) and confirm **0 remaining occurrences**.
2. Run `npx tsc --noEmit` — 0 errors.
3. Run `npm test` — all tests pass.
4. Run `npm run build` — clean production build.
5. Do NOT run `git push` (user will push once ready); report git status clearly.
