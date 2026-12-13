'use client';

import { useEffect } from 'react';
import Link from 'next/link';

// Error boundaries must be Client Components. `digest` matches the server log entry.
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center px-6">
      <p className="font-mono text-sm text-zinc-500">500</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">The error has been logged. Try again, and if it keeps happening contact support.</p>
      {error.digest && <p className="mt-4 text-xs text-zinc-500">Reference: <code>{error.digest}</code></p>}
      <div className="mt-8 flex gap-2">
        <button type="button" onClick={reset} className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">Try again</button>
        <Link href="/" className="inline-flex h-10 items-center rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800">Go to dashboard</Link>
      </div>
    </main>
  );
}
