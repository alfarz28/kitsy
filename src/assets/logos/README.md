# Stack logos

Marks for the 10 supported stacks, stored locally so the app has no runtime image or CDN dependency.

- Source: [Simple Icons](https://simpleicons.org) v16.40.0 (`npm pack simple-icons`), single-path 24x24 SVGs.
- Brand colors come from Simple Icons data. `nextjs.svg`, `express.svg` and `prisma.svg` use `fill="currentColor"` so they follow the text color in light and dark themes. `angular.svg` uses Angular's red-to-purple brand gradient instead of the near-black Simple Icons default.
- `html-css.svg` is the HTML5 mark.
- Licensing: Simple Icons is CC0-1.0, with per-icon exceptions recorded in its data (JavaScript: MIT, Angular: CC-BY-4.0, Vue.js: CC-BY-NC-SA-4.0). All marks are trademarks of their owners and are used here only to identify the matching framework.

Rendered by `src/components/module/StackIcon.tsx`, which inlines the SVG so `currentColor` works.
