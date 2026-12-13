'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { deleteAccount } from '../actions';

function SubmitButton({ enabled }: { enabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={!enabled || pending} className="mt-4 h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white disabled:opacity-50">
      {pending ? 'Deleting...' : 'Delete my account'}
    </button>
  );
}

export function DeleteAccountForm({ email }: { email: string }) {
  const [value, setValue] = useState('');
  return (
    <form action={deleteAccount} className="mt-5">
      <label htmlFor="confirm" className="block text-sm font-medium">
        Type <span className="font-mono">{email}</span> to confirm
      </label>
      <input id="confirm" name="confirm" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" className="mt-1.5 h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      <SubmitButton enabled={value.trim().toLowerCase() === email.toLowerCase()} />
    </form>
  );
}
