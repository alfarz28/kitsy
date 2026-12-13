import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCommandPalette, isMacPlatform } from '@/context/CommandPaletteContext';
import { Button } from '@/components/ui/Button';
import { Kbd } from '@/components/ui/Kbd';
import { usePageTitle } from '@/lib/usePageTitle';

export function NotFoundPage({ message }: { message?: string }) {
  const { setOpen } = useCommandPalette();
  usePageTitle('Not found');
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-start justify-center px-6 py-16">
      <p className="font-mono text-xs text-muted-foreground">404 · route not found</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">This page is not part of the frame.</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{message ?? 'The URL may be mistyped, or the module was renamed.'} Search for it, or head back to a known route.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="primary" size="md" onClick={() => setOpen(true)}>
          <Search size={14} aria-hidden /> Search modules
          <span className="ml-1 hidden items-center gap-0.5 opacity-70 sm:flex">
            <Kbd className="border-transparent bg-white/15 text-inherit">{isMacPlatform() ? '⌘' : 'Ctrl'}</Kbd>
            <Kbd className="border-transparent bg-white/15 text-inherit">K</Kbd>
          </span>
        </Button>
        <Link to="/modules" className="focus-ring inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted">Module catalog</Link>
        <Link to="/" className="focus-ring inline-flex h-9 items-center rounded-md px-4 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">Overview</Link>
      </div>
    </div>
  );
}
