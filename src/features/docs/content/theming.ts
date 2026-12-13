import type { DocPage } from '../types';

export const theming: DocPage = {
  slug: 'theming',
  path: 'theming',
  title: 'Theming & Tokens',
  navLabel: 'Theming & Tokens',
  lead: 'Every color in Kitsy is a CSS custom property with a light and a dark value. Components use semantic names like `--surface` and `--muted-fg`, never raw hex, so switching themes is one class on the root element.',
  blocks: [
    { type: 'h2', id: 'semantic-tokens', text: 'Semantic tokens' },
    {
      type: 'table',
      head: ['Token', 'Used for', 'Light', 'Dark'],
      rows: [
        ['`--bg` / `--fg`', 'Page background and body text', '#ffffff / #09090b', '#09090b / #fafafa'],
        ['`--surface`', 'Cards, popovers, inputs', '#ffffff', '#111113'],
        ['`--muted` / `--muted-fg`', 'Quiet fills and secondary text', '#f4f4f5 / #52525b', '#18181b / #a1a1aa'],
        ['`--border` / `--border-strong`', 'Hairlines and hover borders', '#e4e4e7 / #d4d4d8', '#27272a / #3f3f46'],
        ['`--primary`', 'Primary buttons', '#09090b', '#fafafa'],
        ['`--accent`', 'Links and selection', '#2563eb', '#3b82f6'],
        ['`--ring`', 'Focus outlines', '#18181b', '#d4d4d8'],
        ['`--chart-1` to `--chart-5`', 'Chart series', 'blue, teal, amber, pink, violet', 'lighter steps of the same hues'],
      ],
    },
    { type: 'h2', id: 'define-tokens', text: 'Define tokens' },
    {
      type: 'code',
      tabs: [
        {
          label: 'tokens.css',
          language: 'css',
          code: ':root {\n  --bg: #ffffff;\n  --fg: #09090b;\n  --surface: #ffffff;\n  --muted-fg: #52525b;\n  --border: #e4e4e7;\n  --ring: #18181b;\n  color-scheme: light;\n}\n\n.dark {\n  --bg: #09090b;\n  --fg: #fafafa;\n  --surface: #111113;\n  --muted-fg: #a1a1aa;\n  --border: #27272a;\n  --ring: #d4d4d8;\n  color-scheme: dark;\n}',
        },
        {
          label: 'Tailwind v4',
          language: 'css',
          code: '@import "tailwindcss";\n\n@theme inline {\n  --color-background: var(--bg);\n  --color-foreground: var(--fg);\n  --color-surface: var(--surface);\n  --color-muted-foreground: var(--muted-fg);\n  --color-border: var(--border);\n}\n\n/* Now bg-surface, text-muted-foreground and border-border follow the theme. */',
        },
      ],
    },
    { type: 'h2', id: 'switch-themes', text: 'Switch themes' },
    {
      type: 'p',
      text: 'Toggle the `dark` class on `<html>`, remember the choice in `localStorage`, and fall back to `prefers-color-scheme` when the user has not chosen. Run that logic in a small inline script before the page paints to avoid a flash of the wrong theme. The [Dark Mode Manager](/modules/dark-mode-manager) module has this for every framework.',
    },
    { type: 'h2', id: 'contrast', text: 'Contrast' },
    {
      type: 'list',
      items: [
        'Body text against `--bg` and `--surface` must reach 4.5:1 in both themes; large text needs 3:1.',
        '`--muted-fg` is the lightest text color allowed. Do not use `--border` colors for text.',
        'Status colors come in pairs (`--success` on `--success-bg`) that are checked together.',
      ],
    },
    { type: 'h2', id: 'tune-in-the-studio', text: 'Tune in the studio' },
    {
      type: 'p',
      text: 'The [Token Studio](/studio/tokens) edits shadow scales and button styles and exports CSS, Tailwind, React, Vue and Angular code. For surfaces, rings and glass panels, see [Color, Surface, Glass & Focus Rings](/modules/surface-glass-rings).',
    },
  ],
};
