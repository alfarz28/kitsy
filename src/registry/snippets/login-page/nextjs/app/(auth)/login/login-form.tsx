'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { login, type LoginState } from './actions';

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/dashboard'} />
      {state.error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </div>
      )}
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!state.fieldErrors?.email} aria-describedby="email-error" className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
        {state.fieldErrors?.email && <p id="email-error" className="text-xs text-red-600">{state.fieldErrors.email}</p>}
      </div>
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <Link href="/forgot-password" className="text-xs text-zinc-500 hover:text-zinc-900">Forgot password?</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" aria-invalid={!!state.fieldErrors?.password} aria-describedby="password-error" className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
        {state.fieldErrors?.password && <p id="password-error" className="text-xs text-red-600">{state.fieldErrors.password}</p>}
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}
