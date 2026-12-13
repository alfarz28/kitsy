'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { requestReset, type RequestState } from './actions';

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<RequestState, FormData>(requestReset, {});

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      {state.sentTo ? (
        <div role="status">
          <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm text-zinc-500">If an account exists for <strong>{state.sentTo}</strong>, a reset link is on its way.</p>
          <Link href="/login" className="mt-6 inline-block text-sm font-medium hover:underline">Back to sign in</Link>
        </div>
      ) : (
        <form action={action} className="grid gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
          <div className="grid gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required aria-describedby="email-error" className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
            {state.error && <p id="email-error" className="text-xs text-red-600">{state.error}</p>}
          </div>
          <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
            {pending ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}
    </main>
  );
}
