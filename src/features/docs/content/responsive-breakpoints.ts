import { FLUID_TYPE, TIERS, clampCss, maxFor, resolveFluid } from '@/features/breakpoints/tiers';
import type { DocPage } from '../types';

const range = (id: (typeof TIERS)[number]['id'], min: number) => {
  const max = maxFor(id);
  return min === 0 ? `0 to ${Math.floor(max ?? 0)}px` : max === null ? `${min}px and up` : `${min} to ${Math.floor(max)}px`;
};

export const responsiveBreakpoints: DocPage = {
  slug: 'responsive-breakpoints',
  path: 'responsive-breakpoints',
  title: 'Responsive Breakpoints',
  navLabel: 'Responsive Breakpoints',
  lead: 'Six screen tiers with one source of truth: a Sass map, plain CSS custom media, and a small hook per framework. Write mobile-first `up()` queries by default and reach for `down()` only for overrides.',
  blocks: [
    { type: 'h2', id: 'screen-breakdown', text: 'Screen breakdown' },
    {
      type: 'table',
      head: ['Tier', 'Range', 'Label', 'Columns', 'Gutter', 'Container'],
      rows: TIERS.map((t) => [t.id, range(t.id, t.min), t.label, String(t.columns), `${t.gutter}px`, t.container ? `${t.container}px` : 'fluid']),
    },
    { type: 'demo', demo: 'breakpoint-inspector', caption: 'Pick a tier to see its grid, the exact query and fluid type sizes.' },
    { type: 'h2', id: 'mobile-first-vs-desktop-first', text: 'Mobile-first vs desktop-first' },
    {
      type: 'p',
      text: '**Mobile-first** (`min-width`) styles the smallest screen with no query, then adds rules as space grows. It keeps base CSS small and is what Tailwind and most design systems use. **Desktop-first** (`max-width`) starts wide and removes things; use it for one-off overrides, not as the main approach.',
    },
    {
      type: 'code',
      tabs: [
        { label: 'Mobile-first', language: 'css', code: '.grid { grid-template-columns: 1fr; }\n\n@media (min-width: 768px) {\n  .grid { grid-template-columns: repeat(2, 1fr); }\n}\n\n@media (min-width: 1024px) {\n  .grid { grid-template-columns: repeat(3, 1fr); }\n}' },
        { label: 'Desktop-first', language: 'css', code: '.grid { grid-template-columns: repeat(3, 1fr); }\n\n@media (max-width: 1023.98px) {\n  .grid { grid-template-columns: repeat(2, 1fr); }\n}\n\n@media (max-width: 767.98px) {\n  .grid { grid-template-columns: 1fr; }\n}' },
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Why .98',
      text: 'A `max-width` of `767.98px` never overlaps a `min-width: 768px` query, even on screens with fractional pixel widths.',
    },
    { type: 'h2', id: 'scss-usage', text: 'SCSS usage' },
    {
      type: 'p',
      text: 'Import `_breakpoints.scss` once with `@use`. The mixins read the same map, so renaming a tier happens in one place.',
    },
    {
      type: 'code',
      tabs: [
        {
          label: 'card.scss',
          language: 'scss',
          code: "@use 'breakpoints' as bp;\n\n.card {\n  padding: 1rem;\n\n  @include bp.up(md) {\n    padding: 1.5rem;\n  }\n\n  @include bp.between(md, xl) {\n    border-radius: 12px;\n  }\n\n  @include bp.down(sm) {\n    border-radius: 0;\n  }\n}\n\n.title {\n  font-size: bp.fluid(1.5rem, 2.25rem);\n}",
        },
      ],
    },
    { type: 'h2', id: 'css-media-and-container', text: 'CSS @media and @container' },
    {
      type: 'p',
      text: 'Media queries react to the viewport; container queries react to the space a component actually has. Use `@container` for cards and widgets that appear in both a wide main column and a narrow sidebar.',
    },
    {
      type: 'code',
      tabs: [
        { label: '@media', language: 'css', code: '@media (min-width: 1024px) {\n  .layout {\n    display: grid;\n    grid-template-columns: 240px minmax(0, 1fr);\n  }\n}' },
        { label: '@container', language: 'css', code: '.card-slot {\n  container-type: inline-size;\n}\n\n@container (min-width: 480px) {\n  .card {\n    display: grid;\n    grid-template-columns: 160px 1fr;\n  }\n}' },
      ],
    },
    { type: 'h2', id: 'clamp-cheat-sheet', text: 'clamp() cheat sheet' },
    {
      type: 'p',
      text: '`clamp(min, preferred, max)` scales a size with the viewport but never past its limits. The preferred value mixes `rem` (respects user font size) and `vw` (scales with the screen).',
    },
    {
      type: 'table',
      head: ['Token', 'Value', 'At 375px', 'At 1440px'],
      rows: FLUID_TYPE.map((s) => [`\`${s.token}\``, `\`${clampCss(s)}\``, `${Math.round(resolveFluid(s, 375))}px`, `${Math.round(resolveFluid(s, 1440))}px`]),
    },
    { type: 'h2', id: 'copy-the-files', text: 'Copy the files' },
    { type: 'snippets', module: 'responsive-breakpoints' },
  ],
};
