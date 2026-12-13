import Link from 'next/link';

/** Server Component: the only glass layer on the page, so blur keeps its meaning. */
export function GlassHeader() {
  return (
    <header className="sticky top-3 z-40 mx-3 flex h-12 items-center justify-between rounded-xl border border-glass-border bg-glass px-4 backdrop-blur-md backdrop-saturate-150">
      <Link href="/" className="rounded-md text-sm font-semibold">
        Acme
      </Link>
      <nav className="flex gap-4 text-sm text-muted-foreground">
        <Link href="/docs" className="rounded-md hover:text-foreground">
          Docs
        </Link>
        <Link href="/changelog" className="rounded-md hover:text-foreground">
          Changelog
        </Link>
      </nav>
    </header>
  );
}
