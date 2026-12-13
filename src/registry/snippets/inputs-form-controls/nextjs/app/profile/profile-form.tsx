'use client';

import { useActionState, useState } from 'react';
import { Field, PasswordInput, Select, Switch, TextInput } from '@/components/ui/form-controls';
import { updateProfile, type ProfileState } from './actions';

const initial: ProfileState = { ok: false, errors: {}, values: { name: '', email: '' } };

export function ProfileForm() {
  const [state, formAction, pending] = useActionState(updateProfile, initial);
  const [digest, setDigest] = useState(true);

  return (
    <form action={formAction} className="grid max-w-md gap-4" noValidate>
      <Field label="Full name" error={state.errors.name}>
        {(a) => <TextInput {...a} name="name" defaultValue={state.values.name} autoComplete="name" />}
      </Field>
      <Field label="Email" hint="Used for sign-in and receipts." error={state.errors.email}>
        {(a) => <TextInput {...a} name="email" type="email" defaultValue={state.values.email} autoComplete="email" />}
      </Field>
      <Field label="New password" hint="Leave blank to keep the current one." error={state.errors.password}>
        {(a) => <PasswordInput {...a} name="password" autoComplete="new-password" />}
      </Field>
      <Field label="Timezone">
        {(a) => (
          <Select {...a} name="timezone" defaultValue="UTC">
            <option value="UTC">UTC</option>
            <option value="Europe/Berlin">Europe/Berlin</option>
            <option value="America/New_York">America/New_York</option>
          </Select>
        )}
      </Field>
      <input type="hidden" name="digest" value={String(digest)} />
      <Switch checked={digest} onCheckedChange={setDigest} label="Weekly digest email" />
      <button type="submit" disabled={pending} className="h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Saving...' : 'Save profile'}
      </button>
      {state.ok && <p role="status" className="text-sm text-emerald-600">Profile saved.</p>}
    </form>
  );
}
