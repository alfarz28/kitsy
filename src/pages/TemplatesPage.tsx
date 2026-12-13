import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TEMPLATE_MODULES, defaultControlValues, moduleStacks } from '@/registry';
import { getPreview } from '@/registry/previews';
import { getStack, isStackId } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { useTheme } from '@/context/ThemeContext';
import { ScaledPreview } from '@/components/module/ScaledPreview';
import { StackFilterBar } from '@/components/module/StackFilterBar';
import { StackIcon } from '@/components/module/StackIcon';
import { Segmented } from '@/components/ui/Segmented';
import { usePageTitle } from '@/lib/usePageTitle';

type Kind = 'all' | 'layouts' | 'pages';

export function TemplatesPage() {
  const [params, setParams] = useSearchParams();
  const { resolved } = useTheme();
  usePageTitle('Templates & shells');
  const stack = isStackId(params.get('stack')) ? (params.get('stack') as StackId) : null;
  const kindParam = params.get('kind');
  const kind: Kind = kindParam === 'layouts' || kindParam === 'pages' ? kindParam : 'all';

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const available = useMemo(() => [...new Set(TEMPLATE_MODULES.flatMap(moduleStacks))], []);
  const items = TEMPLATE_MODULES.filter((m) => (kind === 'all' || m.category === kind) && (!stack || moduleStacks(m).includes(stack)));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Templates & shells</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Full-width layouts and complete product pages. Each one opens into a live, resizable preview with the source for every stack it supports.
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <StackFilterBar value={stack} onChange={(s) => set('stack', s)} available={available} />
        <Segmented
          ariaLabel="Template kind"
          value={kind}
          onChange={(k) => set('kind', k === 'all' ? null : k)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'layouts', label: 'Layout shells' },
            { value: 'pages', label: 'Product pages' },
          ]}
        />
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong px-6 py-16 text-center text-sm text-muted-foreground">
          No templates ship {stack ? `${getStack(stack).label} code` : 'for this filter'} yet.{' '}
          <button type="button" className="focus-ring rounded font-medium text-foreground underline underline-offset-4" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((m) => (
            <Link key={m.slug} to={`/modules/${m.slug}`} className="focus-ring group block overflow-hidden rounded-xl border border-border bg-background transition-colors hover:border-border-strong">
              <div className="border-b border-border bg-surface-subtle p-3">
                <div className="overflow-hidden rounded-lg border border-border">
                  <ScaledPreview Preview={getPreview(m.slug)} values={defaultControlValues(m)} theme={resolved} />
                </div>
              </div>
              <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{m.title}</h2>
                  <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{m.summary}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-x-2.5 gap-y-1">
                  {moduleStacks(m).map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                      <StackIcon stack={s} size={12} />
                      {getStack(s).shortLabel}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
