import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight, Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { BrandMark, InitialAvatar, PButton, bool, str } from '../kit';

const MARKETING_LINKS = ['Product', 'Pricing', 'Docs', 'Changelog'];

function PageBody({ label }: { label: string }) {
  return (
    <div className="space-y-3 px-5 py-8">
      <p className="text-sm text-muted-foreground">{label}</p>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-16 rounded-lg border border-border bg-surface-subtle" />
      ))}
    </div>
  );
}

function MarketingHeader({ sticky, active, onNavigate }: { sticky: boolean; active: string; onNavigate: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className={cn('z-10 border-b border-border', sticky ? 'sticky top-0 bg-background/80 backdrop-blur-md' : 'bg-background')}>
      <div className="flex h-14 items-center gap-6 px-4">
        <BrandMark />
        <nav aria-label="Primary (preview)" className="hidden gap-5 text-sm @md:flex">
          {MARKETING_LINKS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onNavigate(l)}
              aria-current={active === l ? 'page' : undefined}
              className={cn('focus-ring rounded', active === l ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              {l}
            </button>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 @md:flex">
          <PButton variant="ghost" size="sm" onClick={() => onNavigate('Sign in')}>Sign in</PButton>
          <PButton size="sm" onClick={() => onNavigate('Trial signup')}>Start free trial</PButton>
        </div>
        <button
          type="button"
          className="focus-ring ml-auto inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted @md:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile (preview)" className="animate-fade-in border-t border-border px-3 py-2 @md:hidden">
          {MARKETING_LINKS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                onNavigate(l);
                setOpen(false);
              }}
              className="focus-ring block w-full rounded-md px-2 py-2.5 text-left text-sm hover:bg-muted"
            >
              {l}
            </button>
          ))}
          <PButton className="mt-2 w-full" onClick={() => { onNavigate('Trial signup'); setOpen(false); }}>Start free trial</PButton>
        </nav>
      )}
    </header>
  );
}

function DocsHeader({ sticky, onSearch }: { sticky: boolean; onSearch: () => void }) {
  const [dark, setDark] = useState(false);
  return (
    <header className={cn('z-10 border-b border-border', sticky ? 'sticky top-0 bg-background/80 backdrop-blur-md' : 'bg-background')}>
      <div className="flex h-14 items-center gap-3 px-4">
        <BrandMark />
        <span className="hidden rounded-md border border-border px-1.5 font-mono text-[11px] text-muted-foreground @sm:inline">v2.4</span>
        <button
          type="button"
          onClick={onSearch}
          className="focus-ring ml-auto flex h-9 w-full max-w-64 items-center gap-2 rounded-md border border-border bg-surface-subtle px-2.5 text-sm text-muted-foreground hover:border-border-strong"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1 truncate text-left">Search docs...</span>
          <kbd className="hidden rounded border border-border px-1 font-mono text-[10px] @sm:inline">Ctrl K</kbd>
        </button>
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          aria-label={`Switch to ${dark ? 'light' : 'dark'} theme (preview only)`}
          aria-pressed={dark}
          className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md hover:bg-muted"
        >
          {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </header>
  );
}

function DashboardHeader({ sticky, onNavigate }: { sticky: boolean; onNavigate: (s: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(3);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className={cn('z-10 flex h-14 items-center gap-2 border-b border-border px-4', sticky ? 'sticky top-0 bg-background/80 backdrop-blur-md' : 'bg-background')}>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li className="hidden @sm:block">
            <button type="button" onClick={() => onNavigate('Workspace')} className="focus-ring rounded hover:text-foreground">Workspace</button>
          </li>
          <li className="hidden items-center gap-1.5 @sm:flex">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <button type="button" onClick={() => onNavigate('Projects')} className="focus-ring rounded hover:text-foreground">Projects</button>
          </li>
          <li className="flex min-w-0 items-center gap-1.5">
            <ChevronRight className="hidden h-3.5 w-3.5 @sm:block" aria-hidden />
            <span aria-current="page" className="truncate font-medium text-foreground">Billing migration</span>
          </li>
        </ol>
      </nav>
      <button
        type="button"
        onClick={() => setUnread(0)}
        className="focus-ring relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
        aria-label={unread ? `Notifications, ${unread} unread. Mark all read` : 'Notifications, none unread'}
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger-solid" aria-hidden />}
      </button>
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Open user menu"
          onClick={() => setMenuOpen((o) => !o)}
          className="focus-ring rounded-full"
        >
          <InitialAvatar name="Jordan Lee" className="h-8 w-8 text-xs" />
        </button>
        {menuOpen && (
          <div role="menu" className="animate-pop-in absolute right-0 top-10 z-20 w-52 rounded-lg border border-border bg-surface p-1 shadow-lg">
            <p className="px-2 py-1.5 text-xs text-muted-foreground">jordan@example.com</p>
            {['Profile', 'Billing'].map((item) => (
              <button
                key={item}
                role="menuitem"
                type="button"
                onClick={() => { onNavigate(item); setMenuOpen(false); }}
                className="focus-ring block w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
              >
                {item}
              </button>
            ))}
            <button
              role="menuitem"
              type="button"
              onClick={() => { onNavigate('Signed out'); setMenuOpen(false); }}
              className="focus-ring block w-full rounded-md px-2 py-1.5 text-left text-sm text-danger hover:bg-muted"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export function NavbarTemplatesPreview({ values }: PreviewProps) {
  const preset = str(values, 'preset', 'saas');
  const sticky = bool(values, 'sticky');
  const [active, setActive] = useState('Pricing');
  const [event, setEvent] = useState<string | null>(null);

  const navigate = (label: string) => {
    setActive(label);
    setEvent(`Navigated to: ${label}`);
  };

  return (
    <div className="relative h-full min-h-[420px] w-full overflow-auto bg-background text-foreground scrollbar-thin">
      {preset === 'saas' && <MarketingHeader sticky={sticky} active={active} onNavigate={navigate} />}
      {preset === 'docs' && <DocsHeader sticky={sticky} onSearch={() => setEvent('Search palette opened')} />}
      {preset === 'dashboard' && <DashboardHeader sticky={sticky} onNavigate={navigate} />}
      <p aria-live="polite" className="mx-5 mt-4 min-h-5 font-mono text-xs text-muted-foreground">
        {event ?? (sticky ? 'Scroll this frame: the header stays pinned.' : 'Header scrolls away with the page.')}
      </p>
      <PageBody label="Page content placeholder" />
    </div>
  );
}
