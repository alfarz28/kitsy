'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { resetPassword } from '../forgot-password/actions';

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get('password'));
    if (password !== data.get('confirm')) return setError('Passwords do not match.');
    startTransition(async () => {
      const result = await resetPassword(token, password);
      if (result.ok) router.push('/login?reset=1');
      else setError(result.error ?? 'Something went wrong.');
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <label htmlFor="password" className="text-sm font-medium">New password</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      <label htmlFor="confirm" className="text-sm font-medium">Confirm password</label>
      <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Saving...' : 'Update password'}
      </button>
    </form>
  );
}
