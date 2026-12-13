'use client';

import { useActionState } from 'react';
import { inviteMember, type InviteState } from './actions';

const input = 'h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm aria-[invalid=true]:border-red-500 dark:border-zinc-800';

export function InviteForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteMember, {});
  const e = state.errors ?? {};
  const v = state.values ?? {};

  return (
    <form action={action} noValidate className="grid max-w-md gap-4">
      {state.ok && <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Invite sent.</p>}
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" defaultValue={v.email} aria-invalid={!!e.email} aria-describedby="email-error" className={input} />
        {e.email && <p id="email-error" className="text-xs text-red-600">{e.email}</p>}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="role" className="text-sm font-medium">Role</label>
        <select id="role" name="role" defaultValue={v.role ?? 'member'} className={input}>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
          <option value="viewer">Viewer</option>
        </select>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="seats" className="text-sm font-medium">Seats</label>
        <input id="seats" name="seats" type="number" min={1} max={50} defaultValue={v.seats ?? '1'} aria-invalid={!!e.seats} aria-describedby="seats-error" className={input} />
        {e.seats && <p id="seats-error" className="text-xs text-red-600">{e.seats}</p>}
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Sending...' : 'Send invite'}
      </button>
    </form>
  );
}
