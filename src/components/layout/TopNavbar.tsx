import { Link, useLocation } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { useCommandPalette, isMacPlatform } from '@/context/CommandPaletteContext';
import { LogoMark } from '@/components/ui/Logo';
import { Kbd } from '@/components/ui/Kbd';
import { Button } from '@/components/ui/Button';
import { GitHubStarButton } from '@/components/site/GitHubStarButton';
import { BuyMeACoffeeButton } from '@/components/site/BuyMeACoffeeButton';
import { cn } from '@/lib/cn';
import { PRIMARY_NAV, isNavActive } from './nav-links';
import { ThemeToggle } from './ThemeToggle';

const Divider = () => <span aria-hidden className="mx-1 hidden h-4 w-px bg-border sm:block" />;

export function TopNavbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const { setOpen } = useCommandPalette();
  const { pathname } = useLocation();
  const mac = isMacPlatform();

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-2 px-4 sm:px-6">
        <Button variant="ghost" size="icon-sm" className="-ml-1.5 lg:hidden" onClick={onOpenMobileNav} aria-label="Open navigation">
          <Menu size={18} strokeWidth={1.75} aria-hidden />
        </Button>
        <Link to="/" className="focus-ring flex shrink-0 items-center gap-2 rounded-md pr-1 text-[15px] font-semibold tracking-[-0.02em]">
          <LogoMark />
          Kitsy
        </Link>
        <nav aria-label="Primary" className="ml-3 hidden items-center lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'focus-ring rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="focus-ring mr-1 hidden h-8 w-60 items-center gap-2 rounded-lg border border-border bg-surface-subtle pl-3 pr-1.5 text-[13px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground sm:flex lg:hidden xl:flex"
          >
            <Search size={14} strokeWidth={1.75} aria-hidden className="shrink-0" />
            <span className="flex-1 truncate text-left">Search documentation...</span>
            <span className="flex items-center gap-0.5">
              <Kbd>{mac ? '⌘' : 'Ctrl'}</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
          <Button variant="ghost" size="icon-sm" className="sm:hidden lg:inline-flex xl:hidden" onClick={() => setOpen(true)} aria-label="Search documentation">
            <Search size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          <Divider />
          <GitHubStarButton className="hidden sm:inline-flex" />
          <ThemeToggle />
          <Divider />
          <BuyMeACoffeeButton compact className="hidden sm:inline-flex" />
        </div>
      </div>
    </header>
  );
}
