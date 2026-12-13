import type { CodeLanguage, StackId } from '@/registry/types';

/**
 * Doc pages are data, not JSX: the same blocks render the page, build the table of contents
 * and export clean Markdown for "Copy page".
 * Inline text supports **bold**, `code` and [label](/path or https://...).
 */
export type DocBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: { title: string; text: string }[] }
  | { type: 'checklist'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'callout'; tone: 'info' | 'warning'; title?: string; text: string }
  | { type: 'code'; tabs: { label: string; language: CodeLanguage; code: string }[] }
  | { type: 'snippets'; module: string; stacks?: StackId[] }
  | { type: 'demo'; demo: DemoId; caption?: string };

export type DemoId = 'breakpoint-inspector' | 'oauth-stepper' | 'route-starter-link';

export interface DocPage {
  slug: string;
  /** URL segment after /docs; the introduction lives at /docs itself. */
  path: string;
  title: string;
  navLabel: string;
  lead: string;
  blocks: DocBlock[];
}

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}
