import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center px-6">
      <p className="font-mono text-sm text-zinc-500">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">The link may be broken, or the page may have been moved or deleted.</p>
      <Link href="/" className="mt-8 inline-flex h-10 w-fit items-center rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800">
        Go to dashboard
      </Link>
    </main>
  );
}
