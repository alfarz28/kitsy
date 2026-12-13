'use client';

import { useActionState, useState } from 'react';
import { signup, type SignupState } from './actions';
import { passwordStrength } from '@/lib/password-strength';

const input = 'h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm aria-[invalid=true]:border-red-500 dark:border-zinc-800';

export function RegisterForm({ showCompany = true }: { showCompany?: boolean }) {
  const [state, action, pending] = useActionState<SignupState, FormData>(signup, {});
  const [password, setPassword] = useState('');
  const strength = passwordStrength(password);
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <div className="grid gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">Full name</label>
        <input id="name" name="name" autoComplete="name" defaultValue={state.values?.name} aria-invalid={!!err.name} aria-describedby="name-error" className={input} />
        {err.name && <p id="name-error" className="text-xs text-red-600">{err.name}</p>}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Work email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} aria-invalid={!!err.email} aria-describedby="email-error" className={input} />
        {err.email && <p id="email-error" className="text-xs text-red-600">{err.email}</p>}
      </div>
      {showCompany && (
        <div className="grid gap-1.5">
          <label htmlFor="company" className="text-sm font-medium">Company <span className="font-normal text-zinc-500">(optional)</span></label>
          <input id="company" name="company" autoComplete="organization" defaultValue={state.values?.company} className={input} />
        </div>
      )}
      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!err.password} aria-describedby="password-help" className={input} />
        <meter min={0} max={4} low={2} high={3} optimum={4} value={strength.score} className="h-1.5 w-full" aria-hidden />
        <p id="password-help" aria-live="polite" className={`text-xs ${err.password ? 'text-red-600' : 'text-zinc-500'}`}>
          {err.password ?? (password ? `${strength.label}. ${strength.missing[0] ?? ''}` : 'At least 8 characters.')}
        </p>
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  );
}
