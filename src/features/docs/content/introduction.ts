import type { DocPage } from '../types';

export const introduction: DocPage = {
  slug: 'introduction',
  path: '',
  title: 'Introduction',
  navLabel: 'Introduction',
  lead: 'Kitsy is a catalog of copy-paste modules with a live preview and real source files for every stack each module supports. There is no package to install and no runtime to adopt: you read the code, copy it, and own it.',
  blocks: [
    { type: 'h2', id: 'what-you-get', text: 'What you get' },
    {
      type: 'list',
      items: [
        '**Modules** at [/modules](/modules): tokens, components, layouts, product pages, RBAC and utilities. Each has controls, a light and dark preview, and a code panel.',
        '**Charts** at [/charts](/charts): area, bar, line and donut charts in plain SVG that follow your theme tokens.',
        '**Starter** at [/studio/starter](/studio/starter): generate a router, layouts and page stubs for React, Next.js, Vue or Angular from a route list.',
        '**Studios** at [/studio/rbac](/studio/rbac) and [/studio/tokens](/studio/tokens): build a role matrix or tune shadows and buttons, then export code.',
      ],
    },
    { type: 'h2', id: 'how-modules-work', text: 'How modules work' },
    {
      type: 'p',
      text: 'Every module is a folder of ordinary source files, one subfolder per stack. The site imports those exact files, so the code you copy is the code the tests parse. Snippets never depend on Kitsy itself; they only use the libraries listed in their install command.',
    },
    {
      type: 'table',
      head: ['Stack', 'What a tab contains'],
      rows: [
        ['React, Next.js, Vue, Angular', 'Components, hooks or services written for that framework'],
        ['HTML/CSS', 'Static markup and a stylesheet, no build step'],
        ['Plain JS, Plain TS', 'Framework-free helpers you can call from anything'],
        ['Express, NestJS, Prisma', 'Server routes, guards and database schema'],
      ],
    },
    { type: 'h2', id: 'pick-a-default-stack', text: 'Pick a default stack' },
    {
      type: 'p',
      text: 'Choose a default stack in the docs sidebar or the mobile menu. It is saved in your browser, and every code panel opens on that tab when the module supports it.',
    },
    { type: 'h2', id: 'where-to-start', text: 'Where to start' },
    {
      type: 'steps',
      items: [
        { title: 'Scaffold routes', text: 'Generate the router and page stubs in [Starter](/studio/starter), or read [Installation & Routes](/docs/installation).' },
        { title: 'Set up breakpoints and tokens', text: 'Copy the breakpoint map from [Responsive Breakpoints](/docs/responsive-breakpoints) and the color tokens from [Theming & Tokens](/docs/theming).' },
        { title: 'Add sign-in and roles', text: 'Follow [Google OAuth Setup](/docs/google-oauth), then the [RBAC Guide](/docs/rbac).' },
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Press Ctrl+K',
      text: 'The command palette (Cmd+K on macOS) searches every module, doc page and studio.',
    },
  ],
};
