import Link from 'next/link';

/**
 * Rendered when a server component or action calls forbidden() from next/navigation.
 * Requires `experimental: { authInterrupts: true }` in next.config.ts.
 */
export default function Forbidden() {
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center px-6">
      <p className="font-mono text-sm text-zinc-500">403</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">You do not have access</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">Ask a workspace admin to grant you a role with permission to view this page.</p>
      <Link href="/" className="mt-8 inline-flex h-10 w-fit items-center rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800">
        Go to dashboard
      </Link>
    </main>
  );
}
