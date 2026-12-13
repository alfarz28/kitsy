import { useEffect } from 'react';
import { Moon, Search, Sun } from 'lucide-react';

interface NavbarDocsProps {
  version: string;
  onOpenSearch: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

/** Docs header: brand, version badge, ⌘K search trigger and theme toggle. */
export function NavbarDocs({ version, onOpenSearch, theme, onToggleTheme }: NavbarDocsProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenSearch]);

  const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex h-14 items-center gap-3 px-4">
        <a href="/docs" className="text-sm font-semibold">Acme Docs</a>
        <span className="rounded-md border border-zinc-200 px-1.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-800">{version}</span>
        <button
          type="button"
          onClick={onOpenSearch}
          className="ml-auto flex h-8 w-full max-w-64 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-sm text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Search className="h-4 w-4" aria-hidden />
          <span className="flex-1 text-left">Search docs...</span>
          <kbd className="hidden rounded border border-zinc-200 px-1 font-mono text-[10px] sm:inline dark:border-zinc-700">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </header>
  );
}
