import { Link } from 'react-router-dom';
import { ArrowUpRight, Info, TriangleAlert } from 'lucide-react';
import { getModule } from '@/registry';
import { CodePanel } from '@/components/module/CodePanel';
import { BreakpointInspector } from '@/features/breakpoints/BreakpointInspector';
import { OAuthFlowStepper } from '@/features/oauth/OAuthFlowStepper';
import type { DemoId, DocBlock } from '@/features/docs/types';
import { cn } from '@/lib/cn';
import { DocCodeTabs } from './DocCodeTabs';
import { Inline } from './Inline';

function Demo({ demo }: { demo: DemoId }) {
  switch (demo) {
    case 'breakpoint-inspector':
      return <BreakpointInspector />;
    case 'oauth-stepper':
      return <OAuthFlowStepper />;
    case 'route-starter-link':
      return (
        <Link to="/studio/starter" className="focus-ring group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong">
          <span>
            <span className="block text-sm font-semibold text-foreground">Open the Route Starter</span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground">Edit routes, preview the folder tree and copy the generated files.</span>
          </span>
          <ArrowUpRight size={16} className="shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
        </Link>
      );
  }
}

function Block({ block, index }: { block: DocBlock; index: number }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={block.id} className="mt-12 scroll-mt-20 border-b border-border pb-2 text-xl font-semibold tracking-[-0.015em] text-foreground first:mt-0">
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 id={block.id} className="mt-8 scroll-mt-20 text-base font-semibold text-foreground">
          {block.text}
        </h3>
      );
    case 'p':
      return (
        <p className="mt-4 text-[15px] leading-7 text-muted-foreground">
          <Inline text={block.text} />
        </p>
      );
    case 'list':
      return (
        <ul className="mt-4 grid list-disc gap-2 pl-5 text-[15px] leading-7 text-muted-foreground marker:text-border-strong">
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    case 'checklist':
      return (
        <ol className="mt-4 grid gap-3">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-[14px] leading-6 text-muted-foreground">
              <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-muted font-mono text-[11px] text-foreground">
                {i + 1}
              </span>
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ol>
      );
    case 'steps':
      return (
        <ol className="mt-5 grid gap-5 border-l border-border pl-6">
          {block.items.map((s, i) => (
            <li key={s.title} className="relative">
              <span aria-hidden className="absolute -left-[37px] top-0 grid h-6 w-6 place-items-center rounded-full border border-border bg-background font-mono text-[11px] text-foreground">
                {i + 1}
              </span>
              <p className="text-[15px] font-medium text-foreground">{s.title}</p>
              <p className="mt-1 text-[14.5px] leading-7 text-muted-foreground">
                <Inline text={s.text} />
              </p>
            </li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div className="scrollbar-thin mt-5 overflow-x-auto rounded-lg border border-border" tabIndex={0} role="region" aria-label="Table">
          <table className="w-full min-w-[520px] border-collapse text-left text-[13.5px]">
            <thead className="bg-surface-subtle">
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col" className="border-b border-border px-3 py-2 font-medium text-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-b border-border last:border-0">
                  {row.map((c, i) => (
                    <td key={i} className={cn('px-3 py-2 align-top leading-6', i === 0 ? 'text-foreground' : 'text-muted-foreground')}>
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout': {
      const Icon = block.tone === 'warning' ? TriangleAlert : Info;
      return (
        <div className={cn('mt-5 flex gap-3 rounded-lg border px-4 py-3', block.tone === 'warning' ? 'border-warning/30 bg-warning-bg' : 'border-info/25 bg-info-bg')}>
          <Icon size={16} className={cn('mt-1 shrink-0', block.tone === 'warning' ? 'text-warning' : 'text-info')} aria-hidden />
          <div className="text-[14px] leading-6 text-foreground">
            {block.title && <p className="font-semibold">{block.title}</p>}
            <p className={cn(block.title && 'mt-0.5')}>
              <Inline text={block.text} />
            </p>
          </div>
        </div>
      );
    }
    case 'code':
      return (
        <div className="mt-5">
          <DocCodeTabs tabs={block.tabs} />
        </div>
      );
    case 'snippets': {
      const mod = getModule(block.module);
      if (!mod) return null;
      const snippets = block.stacks ? mod.snippets.filter((s) => block.stacks!.includes(s.stack)) : mod.snippets;
      return (
        <div className="mt-5">
          <CodePanel snippets={snippets} idPrefix={`doc-${block.module}-${index}`} />
          <p className="mt-2 text-[13px] text-muted-foreground">
            Live preview and controls on the{' '}
            <Link to={`/modules/${mod.slug}`} className="focus-ring rounded-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
              {mod.title}
            </Link>{' '}
            module page.
          </p>
        </div>
      );
    }
    case 'demo':
      return (
        <figure className="mt-6">
          <Demo demo={block.demo} />
          {block.caption && <figcaption className="mt-2 text-[13px] text-muted-foreground">{block.caption}</figcaption>}
        </figure>
      );
  }
}

export function DocContent({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div>
      {blocks.map((b, i) => (
        <Block key={i} block={b} index={i} />
      ))}
    </div>
  );
}
