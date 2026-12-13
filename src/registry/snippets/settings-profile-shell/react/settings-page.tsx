import { useState, type FormEvent } from 'react';

type Section = 'profile' | 'security' | 'danger-zone';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'danger-zone', label: 'Danger zone' },
];

interface User {
  name: string;
  email: string;
  twoFactor: boolean;
}

interface SettingsApi {
  saveProfile: (data: { name: string; email: string }) => Promise<void>;
  setTwoFactor: (enabled: boolean) => Promise<void>;
  signOutOtherSessions: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export function SettingsPage({ user, api, section, onSectionChange }: { user: User; api: SettingsApi; section: Section; onSectionChange: (s: Section) => void }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[12rem_1fr]">
      <nav aria-label="Settings" className="flex gap-1 overflow-x-auto md:flex-col">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={section === s.id ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onSectionChange(s.id);
            }}
            className={`whitespace-nowrap rounded-md px-3 py-2 text-sm ${section === s.id ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900'} ${s.id === 'danger-zone' ? 'text-red-600 dark:text-red-400' : ''}`}
          >
            {s.label}
          </a>
        ))}
      </nav>
      <main id="main">
        {section === 'profile' && <ProfileForm user={user} save={api.saveProfile} />}
        {section === 'security' && <SecurityPanel user={user} api={api} />}
        {section === 'danger-zone' && <DangerZone email={user.email} onDelete={api.deleteAccount} />}
      </main>
    </div>
  );
}

function ProfileForm({ user, save }: { user: User; save: SettingsApi['saveProfile'] }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const dirty = name !== user.name || email !== user.email;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus('saving');
    try {
      await save({ name: name.trim(), email: email.trim() });
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-5">
      <h1 className="text-xl font-semibold">Profile</h1>
      <div className="grid gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">Display name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby="email-hint" className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
        <p id="email-hint" className="text-xs text-zinc-500">Changing it sends a confirmation link to the new address.</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={!dirty || status === 'saving'} className="h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900">
          {status === 'saving' ? 'Saving...' : 'Save changes'}
        </button>
        <span role="status" className="text-sm text-zinc-500">
          {status === 'saved' && 'Saved.'}
          {status === 'error' && <span className="text-red-600">Could not save. Try again.</span>}
        </span>
      </div>
    </form>
  );
}

function SecurityPanel({ user, api }: { user: User; api: SettingsApi }) {
  const [twoFactor, setTwoFactor] = useState(user.twoFactor);
  const [signedOut, setSignedOut] = useState(false);

  return (
    <section className="max-w-lg space-y-6">
      <h1 className="text-xl font-semibold">Security</h1>
      <div className="flex items-start justify-between gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <div>
          <p id="2fa-label" className="text-sm font-medium">Two-factor authentication</p>
          <p className="text-sm text-zinc-500">Require a code from an authenticator app at sign in.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={twoFactor}
          aria-labelledby="2fa-label"
          onClick={async () => {
            await api.setTwoFactor(!twoFactor);
            setTwoFactor(!twoFactor);
          }}
          className={`relative h-6 w-11 shrink-0 rounded-full ${twoFactor ? 'bg-zinc-900 dark:bg-zinc-50' : 'bg-zinc-200 dark:bg-zinc-700'}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] dark:bg-zinc-900 ${twoFactor ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <div>
          <p className="text-sm font-medium">Other sessions</p>
          <p className="text-sm text-zinc-500">{signedOut ? 'Only this device is signed in.' : 'Sign out every device except this one.'}</p>
        </div>
        <button
          type="button"
          disabled={signedOut}
          onClick={async () => {
            await api.signOutOtherSessions();
            setSignedOut(true);
          }}
          className="h-9 rounded-md border border-zinc-200 px-3 text-sm font-medium disabled:opacity-50 dark:border-zinc-800"
        >
          Sign out others
        </button>
      </div>
    </section>
  );
}

function DangerZone({ email, onDelete }: { email: string; onDelete: () => Promise<void> }) {
  const [confirmText, setConfirmText] = useState('');
  const [pending, setPending] = useState(false);
  const matches = confirmText.trim().toLowerCase() === email.toLowerCase();

  return (
    <section aria-labelledby="danger-heading" className="max-w-lg rounded-lg border border-red-200 p-5 dark:border-red-900">
      <h1 id="danger-heading" className="text-xl font-semibold">Delete account</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        This permanently deletes your account and removes you from every workspace. Workspaces you own must be transferred first.
      </p>
      <label htmlFor="confirm-delete" className="mt-5 block text-sm font-medium">
        Type <span className="font-mono">{email}</span> to confirm
      </label>
      <input id="confirm-delete" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" className="mt-1.5 h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      <button
        type="button"
        disabled={!matches || pending}
        onClick={async () => {
          setPending(true);
          await onDelete();
        }}
        className="mt-4 h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? 'Deleting...' : 'Delete my account'}
      </button>
    </section>
  );
}
