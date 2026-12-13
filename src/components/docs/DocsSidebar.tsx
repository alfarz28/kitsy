import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/registry/categories';
import { modulesInCategory } from '@/registry';
import { DOC_PAGES, docHref } from '@/features/docs/pages';
import { StackSelector } from '@/components/layout/StackSelector';
import { cn } from '@/lib/cn';

interface DocsSidebarProps {
  /** Path of the active doc page ('' for the introduction). */
  activeDoc?: string;
  activeModule?: string;
  onNavigate?: () => void;
}

const itemClass = (active: boolean) =>
  cn(
    'focus-ring block truncate rounded-md px-2.5 py-1.5 text-[13px] transition-colors',
    active ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
  );

export function DocsSidebar({ activeDoc, activeModule, onNavigate }: DocsSidebarProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <StackSelector className="min-w-0" />
      <nav aria-label="Documentation" className="min-w-0">
        <p className="mb-1.5 px-2.5 text-xs font-semibold text-foreground">Sections</p>
        <ul className="flex min-w-0 flex-col gap-px">
          {DOC_PAGES.map((page) => {
            const active = page.path === activeDoc;
            return (
              <li key={page.slug} className="min-w-0">
                <Link to={docHref(page)} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={itemClass(active)}>
                  {page.navLabel}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <nav aria-label="Modules" className="flex min-w-0 flex-col gap-5">
        <p className="-mb-3 px-2.5 text-xs font-semibold text-foreground">Modules</p>
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="min-w-0">
            <p className="mb-1 px-2.5 text-[11.5px] text-muted-foreground/90">{cat.shortLabel}</p>
            <ul className="flex min-w-0 flex-col gap-px">
              {modulesInCategory(cat.id).map((m) => {
                const active = m.slug === activeModule;
                return (
                  <li key={m.slug} className="min-w-0">
                    <Link to={`/modules/${m.slug}`} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={itemClass(active)}>
                      {m.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
