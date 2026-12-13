import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '/docs', label: 'Docs' },
  { href: '/changelog', label: 'Changelog' },
];

/** Marketing header: links, sign-in and one primary CTA. Collapses to a disclosure menu below md. */
export function NavbarSaas({ sticky = true }: { sticky?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`${sticky ? 'sticky top-0 z-40' : ''} border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <a href="/" className="text-sm font-semibold tracking-tight">Acme</a>
        <nav aria-label="Primary" className="hidden gap-5 text-sm text-zinc-600 md:flex dark:text-zinc-400">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded hover:text-zinc-950 dark:hover:text-zinc-50">{l.label}</a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <a href="/login" className="rounded-md px-3 py-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400">Sign in</a>
          <a href="/signup" className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900">Start free trial</a>
        </div>
        <button
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-zinc-200 px-4 py-3 md:hidden dark:border-zinc-800">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-md px-2 py-2.5 text-sm">{l.label}</a>
          ))}
          <a href="/signup" className="mt-2 block rounded-md bg-zinc-900 px-3 py-2.5 text-center text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">Start free trial</a>
        </nav>
      )}
    </header>
  );
}
