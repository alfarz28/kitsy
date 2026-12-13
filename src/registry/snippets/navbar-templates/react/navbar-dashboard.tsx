import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight } from 'lucide-react';

interface NavbarDashboardProps {
  breadcrumbs: { label: string; href?: string }[];
  user: { name: string; email: string };
  unread: number;
  onSignOut: () => void;
}

/** App header: breadcrumbs, notification bell with count, and a user menu with click-outside and Escape. */
export function NavbarDashboard({ breadcrumbs, user, unread, onSignOut }: NavbarDashboardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const initials = user.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="flex h-14 items-center gap-3 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950">
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm text-zinc-500">
          {breadcrumbs.map((b, i) => (
            <li key={b.label} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />}
              {b.href && i < breadcrumbs.length - 1 ? (
                <a href={b.href} className="truncate hover:text-zinc-900 dark:hover:text-zinc-100">{b.label}</a>
              ) : (
                <span aria-current="page" className="truncate font-medium text-zinc-900 dark:text-zinc-100">{b.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <a href="/notifications" className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900" aria-label={`Notifications, ${unread} unread`}>
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" aria-hidden />}
      </a>
      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold dark:bg-zinc-800"
        >
          <span className="sr-only">Open user menu for</span>
          {initials}
        </button>
        {menuOpen && (
          <div role="menu" className="absolute right-0 top-10 w-56 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
            <p className="px-2 py-1.5 text-xs text-zinc-500">{user.email}</p>
            <a role="menuitem" href="/settings/profile" className="block rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">Profile</a>
            <a role="menuitem" href="/settings/billing" className="block rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">Billing</a>
            <button role="menuitem" type="button" onClick={onSignOut} className="block w-full rounded-md px-2 py-1.5 text-left text-sm text-red-600 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
