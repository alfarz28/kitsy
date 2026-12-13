import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DocsLayout } from '@/components/docs/DocsLayout';
import { DocContent } from '@/components/docs/DocContent';
import { CopyButton } from '@/components/ui/CopyButton';
import { buttonClasses } from '@/components/ui/Button';
import { adjacentDocs, docHref, getDoc } from '@/features/docs/pages';
import { docToMarkdown, tocOf } from '@/features/docs/markdown';
import { usePageTitle } from '@/lib/usePageTitle';
import { cn } from '@/lib/cn';
import { NotFoundPage } from './NotFoundPage';

export function DocsPage() {
  const { slug } = useParams();
  const page = getDoc(slug);
  usePageTitle(page ? `${page.title} · Docs` : 'Doc not found');
  const toc = useMemo(() => (page ? tocOf(page) : []), [page]);

  if (!page) return <NotFoundPage message={`There is no doc page called "${slug}".`} />;

  const { prev, next } = adjacentDocs(page);
  const iconLink = buttonClasses('outline', 'icon-sm');
  const iconDisabled = cn(iconLink, 'pointer-events-none opacity-40');

  return (
    <DocsLayout key={page.slug} activeDoc={page.path} toc={toc}>
      <article>
        <header className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">{page.title}</h1>
            <div className="flex shrink-0 items-center gap-1.5 pt-1">
              <CopyButton text={() => docToMarkdown(page, window.location.origin)} label="Copy Page" copiedLabel="Copied" />
              {prev ? (
                <Link to={docHref(prev)} className={iconLink} aria-label={`Previous: ${prev.title}`} title={prev.title}>
                  <ChevronLeft size={14} aria-hidden />
                </Link>
              ) : (
                <span className={iconDisabled} aria-hidden>
                  <ChevronLeft size={14} />
                </span>
              )}
              {next ? (
                <Link to={docHref(next)} className={iconLink} aria-label={`Next: ${next.title}`} title={next.title}>
                  <ChevronRight size={14} aria-hidden />
                </Link>
              ) : (
                <span className={iconDisabled} aria-hidden>
                  <ChevronRight size={14} />
                </span>
              )}
            </div>
          </div>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{page.lead}</p>
        </header>

        <DocContent blocks={page.blocks} />

        <nav aria-label="Docs pagination" className="mt-14 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={docHref(prev)} className="focus-ring rounded-lg border border-border p-4 transition-colors hover:border-border-strong hover:bg-surface-subtle">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ChevronLeft size={13} aria-hidden /> Previous
              </span>
              <span className="mt-1 block text-sm font-medium text-foreground">{prev.title}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link to={docHref(next)} className="focus-ring rounded-lg border border-border p-4 text-right transition-colors hover:border-border-strong hover:bg-surface-subtle">
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next <ChevronRight size={13} aria-hidden />
              </span>
              <span className="mt-1 block text-sm font-medium text-foreground">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
    </DocsLayout>
  );
}
