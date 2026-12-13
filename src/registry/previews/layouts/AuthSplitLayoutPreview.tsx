import { useEffect, useState, type FormEvent } from 'react';
import type { PreviewProps } from '../../types';
import { BrandMark, PButton, PField, PInput, Spinner, str } from '../kit';

type Status = 'idle' | 'submitting' | 'done';

export function AuthSplitLayoutPreview({ values }: PreviewProps) {
  const panel = str(values, 'panel', 'product');
  const formKind = str(values, 'form', 'login');
  const isSignup = formKind === 'signup';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    setError(null);
    setStatus('idle');
  }, [formKind]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (password.length < (isSignup ? 8 : 1)) return setError(isSignup ? 'Use at least 8 characters.' : 'Enter your password.');
    setError(null);
    setStatus('submitting');
    window.setTimeout(() => setStatus('done'), 900);
  };

  return (
    <div className="grid h-full min-h-[520px] w-full bg-background text-foreground @3xl:grid-cols-2">
      <div className="flex flex-col px-6 py-6">
        <BrandMark />
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
          {status === 'done' ? (
            <div className="animate-fade-in" role="status">
              <h1 className="text-2xl font-semibold tracking-tight">{isSignup ? 'Check your inbox' : 'Signed in'}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {isSignup ? `We sent a confirmation link to ${email}.` : `Preview only: no session was created for ${email}.`}
              </p>
              <PButton variant="outline" className="mt-5" onClick={() => setStatus('idle')}>Back to form</PButton>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">{isSignup ? 'Create your account' : 'Sign in'}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{isSignup ? 'Start with a free workspace. No card required.' : 'Use your work email to continue.'}</p>
              <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
                <PField label="Email" htmlFor="auth-email">
                  <PInput id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error && error.includes('email')} />
                </PField>
                <PField label="Password" htmlFor="auth-password" hint={isSignup ? 'At least 8 characters.' : undefined}>
                  <PInput id="auth-password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!error && !error.includes('email')} />
                </PField>
                {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                <PButton type="submit" size="lg" disabled={status === 'submitting'} className="w-full">
                  {status === 'submitting' && <Spinner />}
                  {isSignup ? 'Create account' : 'Sign in'}
                </PButton>
              </form>
            </>
          )}
        </main>
        <p className="text-xs text-muted-foreground">Terms · Privacy (links in your app)</p>
      </div>

      <aside className="hidden flex-col justify-end border-l border-border bg-surface-subtle p-10 @3xl:flex">
        {panel === 'product' ? (
          <div className="max-w-md space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Permissions your whole team can read.</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Roles inherit from each other, so a change lands everywhere once.</li>
              <li>Every check returns the reason it passed or failed.</li>
              <li>Export the policy as code for the stack you already run.</li>
            </ul>
          </div>
        ) : (
          <figure className="max-w-md rounded-lg border border-dashed border-border-strong p-6">
            <blockquote className="text-lg font-medium leading-relaxed text-muted-foreground">[Customer quote: paste a real, attributable quote here]</blockquote>
            <figcaption className="mt-4 font-mono text-xs text-muted-foreground">[Name], [Role] at [Company]</figcaption>
          </figure>
        )}
      </aside>
    </div>
  );
}
