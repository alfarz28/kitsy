import { getModule } from '@/registry';
import { STACKS } from '@/registry/stacks';
import type { DocBlock, DocPage, TocItem } from './types';
import { stripInline } from './inline';

const DEMO_TEXT: Record<string, string> = {
  'breakpoint-inspector': 'Interactive screen breakdown inspector (open the page to use it).',
  'oauth-stepper': 'Interactive OAuth flow stepper (open the page to use it).',
  'route-starter-link': 'Route Starter studio: /studio/starter',
};

const fence = (lang: string, code: string) => {
  const ticks = code.includes('```') ? '````' : '```';
  return `${ticks}${lang}\n${code.replace(/\n+$/, '')}\n${ticks}`;
};

const cell = (s: string) => s.replace(/\|/g, '\\|');

function blockToMarkdown(block: DocBlock, origin: string): string {
  switch (block.type) {
    case 'h2':
      return `## ${block.text}`;
    case 'h3':
      return `### ${block.text}`;
    case 'p':
      return absolutize(block.text, origin);
    case 'list':
      return block.items.map((i) => `- ${absolutize(i, origin)}`).join('\n');
    case 'checklist':
      return block.items.map((i) => `- [ ] ${absolutize(i, origin)}`).join('\n');
    case 'steps':
      return block.items.map((s, i) => `${i + 1}. **${s.title}.** ${absolutize(s.text, origin)}`).join('\n');
    case 'table':
      return [
        `| ${block.head.map(cell).join(' | ')} |`,
        `| ${block.head.map(() => '---').join(' | ')} |`,
        ...block.rows.map((r) => `| ${r.map((c) => cell(absolutize(c, origin))).join(' | ')} |`),
      ].join('\n');
    case 'callout':
      return `> **${block.title ?? (block.tone === 'warning' ? 'Warning' : 'Note')}:** ${absolutize(block.text, origin)}`;
    case 'code':
      return block.tabs.map((t) => (block.tabs.length > 1 ? `**${t.label}**\n\n` : '') + fence(t.language, t.code)).join('\n\n');
    case 'snippets': {
      const mod = getModule(block.module);
      if (!mod) return '';
      const snippets = block.stacks ? mod.snippets.filter((s) => block.stacks!.includes(s.stack)) : mod.snippets;
      return snippets
        .map((s) => {
          const label = STACKS.find((x) => x.id === s.stack)?.label ?? s.stack;
          const files = s.files.map((f) => `\`${f.filename}\`\n\n${fence(f.language, f.code)}`).join('\n\n');
          return `#### ${label}\n\n${s.installCmd ? fence('bash', s.installCmd) + '\n\n' : ''}${files}`;
        })
        .join('\n\n');
    }
    case 'demo':
      return `> ${DEMO_TEXT[block.demo]}${block.caption ? ` ${block.caption}` : ''}`;
  }
}

/** Relative links become absolute so pasted Markdown still points somewhere. */
function absolutize(text: string, origin: string): string {
  return origin ? text.replace(/\]\((\/[^)\s]*)\)/g, `](${origin}$1)`) : text;
}

export function docToMarkdown(page: DocPage, origin = ''): string {
  const parts = [`# ${page.title}`, page.lead, ...page.blocks.map((b) => blockToMarkdown(b, origin))];
  return `${parts.filter(Boolean).join('\n\n')}\n`;
}

export function tocOf(page: DocPage): TocItem[] {
  return page.blocks.flatMap((b) => (b.type === 'h2' || b.type === 'h3' ? [{ id: b.id, text: stripInline(b.text), depth: b.type === 'h2' ? 2 : 3 } as TocItem] : []));
}
