import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { adjacentModules, getModule, moduleStacks } from '@/registry';
import { getCategory } from '@/registry/categories';
import { getPreview } from '@/registry/previews';
import { PreviewStage } from '@/components/module/PreviewStage';
import { CodePanel } from '@/components/module/CodePanel';
import { StackBadge } from '@/components/module/StackBadge';
import { CategoryIcon } from '@/components/module/CategoryIcon';
import { DocsLayout } from '@/components/docs/DocsLayout';
import type { TocItem } from '@/features/docs/types';
import { usePageTitle } from '@/lib/usePageTitle';
import { NotFoundPage } from './NotFoundPage';

export function ModuleDetailPage() {
  const { slug = '' } = useParams();
  const module = getModule(slug);
  usePageTitle(module?.title ?? 'Module not found');
  const hasRelated = (module?.relatedSlugs ?? []).some((s) => getModule(s));
  const toc = useMemo<TocItem[]>(
    () => [
      { id: 'preview', text: 'Preview', depth: 2 },
      { id: 'source', text: 'Source', depth: 2 },
      ...(hasRelated ? [{ id: 'related', text: 'Pairs well with', depth: 2 } as TocItem] : []),
    ],
    [hasRelated],
  );

  if (!module) return <NotFoundPage message={`There is no module with the slug "${slug}".`} />;

  const Preview = getPreview(module.slug);
  const category = getCategory(module.category);
  const { prev, next } = adjacentModules(module.slug);
  const related = (module.relatedSlugs ?? []).map(getModule).filter((m) => m !== undefined);

  return (
    <DocsLayout key={module.slug} activeModule={module.slug} toc={toc} wide>
      <article>
        <div className="mb-4 flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
            <Link to="/modules" className="focus-ring rounded hover:text-foreground">Modules</Link>
            <ChevronRight size={13} aria-hidden />
            <Link to={`/modules?category=${category.id}`} className="focus-ring flex items-center gap-1 truncate rounded hover:text-foreground">
              <CategoryIcon name={category.iconName} size={13} />
              {category.shortLabel}
            </Link>
          </nav>
        </div>

        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{module.title}</h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground">{module.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {moduleStacks(module).map((s) => (
              <StackBadge key={s} stack={s} />
            ))}
          </div>
        </header>

        <section id="preview" aria-label="Preview" className="scroll-mt-20">
          <PreviewStage key={module.slug} module={module} Preview={Preview} />
        </section>

        <section id="source" aria-labelledby="code-heading" className="mt-10 scroll-mt-20">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="code-heading" className="text-lg font-semibold tracking-[-0.015em]">Source</h2>
            <span className="hidden text-xs text-muted-foreground sm:inline">Opens on your default stack when this module supports it.</span>
          </div>
          <CodePanel key={module.slug} snippets={module.snippets} idPrefix={`code-${module.slug}`} />
        </section>

        {module.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="mr-1">Tags</span>
            {module.tags.map((t) => (
              <Link key={t} to={`/modules?q=${encodeURIComponent(t)}`} className="focus-ring rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] hover:text-foreground">
                {t}
              </Link>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section id="related" aria-labelledby="related-heading" className="mt-10 scroll-mt-20">
            <h2 id="related-heading" className="mb-3 text-lg font-semibold tracking-[-0.015em]">Pairs well with</h2>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {related.map((m) => (
                <li key={m.slug}>
                  <Link to={`/modules/${m.slug}`} className="focus-ring flex items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-surface-subtle">
                    <span className="font-medium">{m.title}</span>
                    <span className="hidden truncate text-[13px] text-muted-foreground sm:block">{m.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Module pagination" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={`/modules/${prev.slug}`} className="focus-ring group rounded-lg border border-border p-4 hover:border-border-strong">
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><ChevronLeft size={13} aria-hidden /> Previous</span>
              <span className="mt-1 block text-sm font-medium">{prev.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link to={`/modules/${next.slug}`} className="focus-ring group rounded-lg border border-border p-4 text-right hover:border-border-strong">
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next <ChevronRight size={13} aria-hidden /></span>
              <span className="mt-1 block text-sm font-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
    </DocsLayout>
  );
}
