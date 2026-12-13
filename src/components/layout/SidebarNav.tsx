import { NavLink } from 'react-router-dom';
import { CATEGORIES } from '@/registry/categories';
import { modulesInCategory, moduleStacks } from '@/registry';
import type { CategoryId, StackId } from '@/registry/types';
import { cn } from '@/lib/cn';
import { CategoryIcon } from '@/components/module/CategoryIcon';

interface SidebarNavProps {
  activeSlug?: string;
  activeCategory?: CategoryId | null;
  stackFilter?: StackId | null;
  onNavigate?: () => void;
}

export function SidebarNav({ activeSlug, activeCategory, stackFilter, onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Module categories" className="flex min-w-0 flex-col gap-5 py-1">
      {CATEGORIES.map((cat) => {
        const modules = modulesInCategory(cat.id);
        const matching = stackFilter ? modules.filter((m) => moduleStacks(m).includes(stackFilter)).length : modules.length;
        const params = new URLSearchParams({ category: cat.id });
        if (stackFilter) params.set('stack', stackFilter);
        return (
          <div key={cat.id} className="min-w-0">
            <NavLink
              to={`/modules?${params}`}
              onClick={onNavigate}
              className={cn(
                'focus-ring mb-1 flex items-center gap-2 rounded-md px-2 py-1 text-[13px] font-semibold',
                activeCategory === cat.id ? 'text-foreground' : 'text-foreground/90 hover:text-foreground',
              )}
            >
              <CategoryIcon name={cat.iconName} size={14} className="text-muted-foreground" />
              <span className="flex-1 truncate">{cat.shortLabel}</span>
              <span className="font-mono text-[11px] font-normal tabular-nums text-muted-foreground">
                {stackFilter ? `${matching}/${modules.length}` : modules.length}
              </span>
            </NavLink>
            <ul className="ml-[15px] flex min-w-0 flex-col border-l border-border">
              {modules.map((m) => {
                const dimmed = stackFilter ? !moduleStacks(m).includes(stackFilter) : false;
                const active = m.slug === activeSlug;
                return (
                  <li key={m.slug} className="min-w-0">
                    <NavLink
                      to={`/modules/${m.slug}`}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      title={dimmed ? 'Not available for the selected stack' : undefined}
                      className={cn(
                        'focus-ring -ml-px block truncate border-l py-1 pl-3 pr-2 text-[13px] transition-colors',
                        active ? 'border-foreground font-medium text-foreground' : 'border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground',
                        dimmed && 'opacity-45',
                      )}
                    >
                      {m.title}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
