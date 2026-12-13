import type { ReactNode } from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Link href="/" className="text-sm font-semibold tracking-tight">Acme</Link>
        <main id="main" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {children}
        </main>
        <p className="text-xs text-zinc-500">
          <Link href="/terms" className="hover:underline">Terms</Link> · <Link href="/privacy" className="hover:underline">Privacy</Link>
        </p>
      </div>
      <aside className="hidden border-l border-zinc-200 bg-zinc-50 p-10 lg:flex lg:flex-col lg:justify-end dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="max-w-md text-2xl font-semibold tracking-tight">Permissions your whole team can read.</h2>
        <p className="mt-3 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
          Roles inherit from each other, and every check returns the reason it passed or failed.
        </p>
      </aside>
    </div>
  );
}
