# Contributing to Kitsy

Thanks for helping. Kitsy is a catalog of copy-paste modules, so most contributions are new modules, new stack tabs for existing modules, or fixes to snippet code.

## Run it locally

Requires Node 20.19+ (or 22.12+).

```bash
git clone https://github.com/alfarz28/Kitsy.git
cd Kitsy
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run build      # typecheck + production build
```

## Add a module

1. **Snippets:** create real files under `src/registry/snippets/<slug>/<stack>/<path>`. The file extension sets the highlighting language. Snippets must not import anything from Kitsy itself.
2. **Definition:** add `src/registry/modules/<category>/<slug>.ts` and list each stack with `snippet(slug, stack, { dependencies, notes, order })`.
3. **Preview:** add `src/registry/previews/<category>/<Name>Preview.tsx`. Use theme tokens (`bg-surface`, `text-muted-foreground`) instead of `dark:` variants, and container queries (`@md:`) instead of viewport breakpoints.
4. **Register:** import the definition in `src/registry/index.ts` and the preview in `src/registry/previews/index.ts`, then update the module count in `src/registry/registry.test.ts`.

The README's "Add a module" section has a full example.

## Add a stack

Add the id to `StackId` in `src/registry/types.ts`, describe it in `src/registry/stacks.ts`, and map new file extensions in `EXTENSION_LANGUAGE` in `src/registry/snippet-loader.ts` (plus a Prism grammar in `src/lib/prism-setup.ts` if needed).

## Add a doc page

Write a `DocPage` in `src/features/docs/content/` and add it to `DOC_PAGES` in `src/features/docs/pages.ts`.

## Code style

- TypeScript strict mode; no `any` in app code.
- Snippets should be complete, runnable files: no `TODO`, no placeholder logic, real imports.
- UI copy: plain, specific sentences. No em dashes, no invented numbers or testimonials.
- Every control needs a visible focus state, an accessible name and keyboard support. Respect `prefers-reduced-motion`.
- Check both light and dark themes and narrow screens.

## Pull request checklist

- [ ] `npx tsc --noEmit` passes
- [ ] `npm test` passes
- [ ] `npm run build` passes
- [ ] New modules have a preview, snippets for each listed stack and an updated module count
- [ ] Checked in light and dark mode and at mobile width
- [ ] No secrets, `.env` files or generated `dist/` output committed

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
