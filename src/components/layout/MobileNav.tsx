import { Link, NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { CATEGORIES } from '@/registry/categories';
import { CategoryIcon } from '@/components/module/CategoryIcon';
import { GitHubStarButton } from '@/components/site/GitHubStarButton';
import { BuyMeACoffeeButton } from '@/components/site/BuyMeACoffeeButton';
import { Drawer } from './Drawer';
import { PRIMARY_NAV, isNavActive } from './nav-links';
import { StackSelector } from './StackSelector';

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation();
  return (
    <Drawer open={open} onClose={onClose} title="Navigation">
      <nav aria-label="Mobile" className="grid gap-0.5 p-3">
        {PRIMARY_NAV.map((item) => {
          const active = isNavActive(item, pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'focus-ring flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium',
                active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          );
        })}
        <Link to="/studio/tokens" onClick={onClose} className="focus-ring flex h-10 items-center rounded-md px-3 pl-6 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
          Token Studio
        </Link>
      </nav>
      <div className="border-t border-border p-3">
        <p className="px-3 pb-2 pt-1 font-mono text-[11px] text-muted-foreground">Categories</p>
        <div className="grid gap-0.5">
          {CATEGORIES.map((c) => (
            <NavLink key={c.id} to={`/modules?category=${c.id}`} onClick={onClose} className="focus-ring flex h-10 items-center gap-2.5 rounded-md px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
              <CategoryIcon name={c.iconName} size={15} />
              {c.label}
            </NavLink>
          ))}
        </div>
      </div>
      <div className="grid gap-4 border-t border-border p-4">
        <StackSelector />
        <div className="flex items-center gap-2">
          <GitHubStarButton className="border border-border" />
          <BuyMeACoffeeButton className="h-10 flex-1" />
        </div>
      </div>
    </Drawer>
  );
}
