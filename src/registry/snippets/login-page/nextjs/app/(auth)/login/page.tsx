import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mb-6 mt-1 text-sm text-zinc-500">
        No account? <Link href="/signup" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">Create one</Link>
      </p>
      <div className="mb-6 grid grid-cols-2 gap-2">
        {/* OAuth routes are plain links so they work before hydration. */}
        <a href="/api/auth/github" className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-200 text-sm font-medium dark:border-zinc-800">GitHub</a>
        <a href="/api/auth/google" className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-200 text-sm font-medium dark:border-zinc-800">Google</a>
      </div>
      <LoginForm callbackUrl={callbackUrl?.startsWith('/') ? callbackUrl : undefined} />
    </main>
  );
}
