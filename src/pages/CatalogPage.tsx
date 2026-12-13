import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ListFilter, Search, X } from 'lucide-react';
import { filterModules } from '@/registry';
import { CATEGORIES, getCategory, isCategoryId } from '@/registry/categories';
import { getStack, isStackId } from '@/registry/stacks';
import type { CategoryId, StackId } from '@/registry/types';
import { ModuleCard } from '@/components/module/ModuleCard';
import { StackFilterBar } from '@/components/module/StackFilterBar';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { Drawer } from '@/components/layout/Drawer';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { usePageTitle } from '@/lib/usePageTitle';

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const category = isCategoryId(params.get('category')) ? (params.get('category') as CategoryId) : null;
  const stack = isStackId(params.get('stack')) ? (params.get('stack') as StackId) : null;
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);
  const [drawer, setDrawer] = useState(false);

  usePageTitle(category ? `${getCategory(category).label} modules` : 'Modules');

  useEffect(() => setDraft(q), [q]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (draft !== q) update({ q: draft.trim() ? draft : null });
    }, 120);
    return () => window.clearTimeout(t);
  }, [draft]);

  const results = useMemo(() => filterModules({ category, stack, query: q }), [category, stack, q]);
  const hasFilters = Boolean(category || stack || q);

  return (
    <div className="mx-auto flex max-w-[1440px] gap-10 px-4 sm:px-6">
      <aside className="scrollbar-thin sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto py-8 lg:block">
        <SidebarNav activeCategory={category} stackFilter={stack} />
      </aside>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Browse modules">
        <div className="p-4">
          <SidebarNav activeCategory={category} stackFilter={stack} onNavigate={() => setDrawer(false)} />
        </div>
      </Drawer>

      <div className="min-w-0 flex-1 py-8 sm:py-10">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{category ? getCategory(category).label : 'Module catalog'}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {category
              ? getCategory(category).description
              : 'Every module ships a live preview and idiomatic source for each stack it supports. Filter by the stack you are shipping on.'}
          </p>
        </header>

        <div className="mb-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Filter by name, tag or stack" aria-label="Filter modules" className="h-9 pl-8" type="search" />
          </div>
          <Button variant="outline" size="md" className="lg:hidden" onClick={() => setDrawer(true)}>
            <ListFilter size={14} aria-hidden /> Browse
          </Button>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          <button
            type="button"
            aria-pressed={!category}
            onClick={() => update({ category: null })}
            className={cn('focus-ring h-7 rounded-md px-2.5 text-xs font-medium transition-colors', !category ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}
          >
            All categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => update({ category: category === c.id ? null : c.id })}
              className={cn('focus-ring h-7 rounded-md px-2.5 text-xs font-medium transition-colors', category === c.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              {c.shortLabel}
            </button>
          ))}
        </div>

        <StackFilterBar value={stack} onChange={(s) => update({ stack: s })} className="mb-6" />

        <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground" aria-live="polite">
          <span className="font-mono tabular-nums">
            {results.length} {results.length === 1 ? 'module' : 'modules'}
            {stack && ` with ${getStack(stack).label} code`}
          </span>
          {hasFilters && (
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="focus-ring inline-flex items-center gap-1 rounded hover:text-foreground">
              <X size={12} aria-hidden /> Clear filters
            </button>
          )}
        </div>

        {results.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((m) => (
              <ModuleCard key={m.slug} module={m} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="text-sm font-medium">No modules match these filters</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {q ? <>Nothing matched "{q}"{stack ? ` for ${getStack(stack).label}` : ''}.</> : 'This combination has no modules yet.'}
            </p>
            <Button variant="outline" className="mt-4" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
