import { useState, type FormEvent } from 'react';

interface LoginFormProps {
  /** Resolve on success; throw an Error with a user-facing message on failure. */
  onSubmit: (credentials: { email: string; password: string; remember: boolean }) => Promise<void>;
  /** Start an OAuth redirect, e.g. window.location.assign(`/auth/${provider}`). */
  onOAuth?: (provider: 'github' | 'google') => void;
}

export function LoginForm({ onSubmit, onOAuth }: LoginFormProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    try {
      await onSubmit({
        email: String(data.get('email')).trim(),
        password: String(data.get('password')),
        remember: data.get('remember') === 'on',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-zinc-500">
        No account? <a href="/signup" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">Create one</a>
      </p>

      {onOAuth && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onOAuth('github')} className="h-10 rounded-md border border-zinc-200 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900">GitHub</button>
            <button type="button" onClick={() => onOAuth('google')} className="h-10 rounded-md border border-zinc-200 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900">Google</button>
          </div>
          <div className="my-6 flex items-center gap-3 text-xs text-zinc-500">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />or<span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className={`grid gap-4 ${onOAuth ? '' : 'mt-6'}`}>
        {error && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}
        <div className="grid gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
        </div>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            <a href="/forgot-password" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Forgot password?</a>
          </div>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="h-10 rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="remember" className="h-4 w-4" /> Keep me signed in
        </label>
        <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
          {pending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
