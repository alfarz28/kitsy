'use client';

import { useActionState } from 'react';
import { updateProfile, type ProfileState } from '../actions';

export function ProfileForm({ defaultName, email }: { defaultName: string; email: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});

  return (
    <form action={action} className="mt-5 space-y-5">
      <div className="grid gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">Display name</label>
        <input id="name" name="name" defaultValue={defaultName} aria-describedby="name-msg" className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" value={email} readOnly aria-describedby="email-hint" className="h-10 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900" />
        <p id="email-hint" className="text-xs text-zinc-500">Contact support to change your sign-in email.</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900">
          {pending ? 'Saving...' : 'Save changes'}
        </button>
        <p id="name-msg" role="status" className="text-sm">
          {state.ok && <span className="text-zinc-500">Saved.</span>}
          {state.error && <span className="text-red-600">{state.error}</span>}
        </p>
      </div>
    </form>
  );
}
