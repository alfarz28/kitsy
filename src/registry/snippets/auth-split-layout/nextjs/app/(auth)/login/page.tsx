import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Sign in' };

// The (auth) route group shares the split layout without adding a URL segment.
export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-zinc-500">
        New here? <Link href="/signup" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">Create an account</Link>
      </p>
      {/* Drop in <LoginForm /> from the Login Page module. */}
    </>
  );
}
