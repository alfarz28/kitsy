import { useEffect, useState, type FormEvent } from 'react';

const RESEND_COOLDOWN_S = 30;

interface Api {
  requestReset: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

/** Step 1 + 2: request a link, then confirm it was sent with a resend cooldown. */
export function ForgotPassword({ api }: { api: Pick<Api, 'requestReset'> }) {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    setPending(true);
    try {
      // The API should respond 200 whether or not the account exists.
      await api.requestReset(email.trim());
      setSentTo(email.trim());
      setCooldown(RESEND_COOLDOWN_S);
    } finally {
      setPending(false);
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-2 text-sm text-zinc-500">
          If an account exists for <strong className="text-zinc-900 dark:text-zinc-100">{sentTo}</strong>, a reset link is on its way. It expires in 30 minutes.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={() => send()} disabled={cooldown > 0 || pending} className="h-10 rounded-md border border-zinc-200 px-4 text-sm font-medium disabled:opacity-50 dark:border-zinc-800">
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}
          </button>
          <button type="button" onClick={() => setSentTo(null)} className="h-10 rounded-md px-4 text-sm text-zinc-500 hover:text-zinc-900">
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="grid max-w-sm gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
        <p className="mt-1 text-sm text-zinc-500">Enter the email you sign in with and we will send a reset link.</p>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="reset-email" className="text-sm font-medium">Email</label>
        <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Sending...' : 'Send reset link'}
      </button>
      <a href="/login" className="text-center text-sm text-zinc-500 hover:text-zinc-900">Back to sign in</a>
    </form>
  );
}

/** Step 3: choose a new password using the token from the email link. */
export function ResetPassword({ token, api, onDone }: { token: string; api: Pick<Api, 'resetPassword'>; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    setPending(true);
    setError(null);
    try {
      await api.resetPassword(token, password);
      onDone();
    } catch {
      setError('This link has expired. Request a new one.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-sm gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <div className="grid gap-1.5">
        <label htmlFor="new-password" className="text-sm font-medium">New password</label>
        <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="confirm-password" className="text-sm font-medium">Confirm password</label>
        <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Saving...' : 'Update password'}
      </button>
    </form>
  );
}
