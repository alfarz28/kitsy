import { useId, useState, type FormEvent } from 'react';
import { passwordStrength } from './password-strength';

interface RegisterValues {
  name: string;
  email: string;
  password: string;
  company?: string;
}

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => Promise<void>;
  showCompany?: boolean;
}

const BAR_COLORS = ['bg-zinc-200', 'bg-red-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'];

export function RegisterForm({ onSubmit, showCompany = false }: RegisterFormProps) {
  const id = useId();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const strength = passwordStrength(password);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (strength.score < 2) {
      setError('Choose a stronger password.');
      return;
    }
    const data = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    try {
      await onSubmit({
        name: String(data.get('name')).trim(),
        email: String(data.get('email')).trim(),
        password,
        company: showCompany ? String(data.get('company') ?? '').trim() || undefined : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account.');
    } finally {
      setPending(false);
    }
  }

  const input = 'h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800';

  return (
    <form onSubmit={handleSubmit} className="grid w-full max-w-sm gap-4">
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-name`} className="text-sm font-medium">Full name</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required className={input} />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium">Work email</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required className={input} />
      </div>
      {showCompany && (
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-company`} className="text-sm font-medium">Company <span className="font-normal text-zinc-500">(optional)</span></label>
          <input id={`${id}-company`} name="company" autoComplete="organization" className={input} />
        </div>
      )}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-password`} className="text-sm font-medium">Password</label>
        <input
          id={`${id}-password`}
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby={`${id}-strength`}
          className={input}
        />
        <div className="flex gap-1" aria-hidden>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${strength.score >= i ? BAR_COLORS[strength.score] : 'bg-zinc-200 dark:bg-zinc-800'}`} />
          ))}
        </div>
        <p id={`${id}-strength`} aria-live="polite" className="text-xs text-zinc-500">
          {password ? `${strength.label}${strength.missing[0] ? `. ${strength.missing[0]}.` : '.'}` : 'At least 8 characters.'}
        </p>
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Creating account...' : 'Create account'}
      </button>
      <p className="text-xs text-zinc-500">
        By creating an account you agree to the <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy Policy</a>.
      </p>
    </form>
  );
}
