import { useEffect, useState, type FormEvent } from 'react';
import type { PreviewProps } from '../../types';
import { BrandMark, GitHubMark, GoogleMark, PButton, PField, PInput, Spinner, bool } from '../kit';

const CREDENTIAL_ERROR = 'Email or password is incorrect.';

export function LoginPagePreview({ values }: PreviewProps) {
  const oauth = bool(values, 'oauth');
  const forceError = bool(values, 'error');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(forceError ? CREDENTIAL_ERROR : null);
  const [pending, setPending] = useState<null | 'form' | 'github' | 'google'>(null);
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => setFormError(forceError ? CREDENTIAL_ERROR : null), [forceError]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : 'Enter a valid email address.',
      password: password ? undefined : 'Enter your password.',
    };
    setFieldErrors(next);
    setFormError(null);
    if (next.email || next.password) {
      document.getElementById(next.email ? 'login-email' : 'login-password')?.focus();
      return;
    }
    setPending('form');
    window.setTimeout(() => {
      setPending(null);
      if (forceError) setFormError(CREDENTIAL_ERROR);
      else setSignedIn(email.trim());
    }, 800);
  };

  const startOAuth = (provider: 'github' | 'google') => {
    setPending(provider);
    window.setTimeout(() => {
      setPending(null);
      setSignedIn(provider === 'github' ? 'GitHub account' : 'Google account');
    }, 800);
  };

  return (
    <div className="flex h-full min-h-[560px] w-full flex-col bg-background px-6 py-6 text-foreground">
      <BrandMark />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
        {signedIn ? (
          <div role="status" className="animate-fade-in">
            <h1 className="text-2xl font-semibold tracking-tight">Signed in</h1>
            <p className="mt-1 text-sm text-muted-foreground">Preview only: a real app would redirect {signedIn} to /dashboard{remember ? ' with a 30 day session' : ''}.</p>
            <PButton variant="outline" className="mt-5" onClick={() => { setSignedIn(null); setPassword(''); }}>Sign out</PButton>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              No account?{' '}
              <button type="button" onClick={() => setNote('Would navigate to /signup')} className="focus-ring rounded font-medium text-foreground underline underline-offset-4">
                Create one
              </button>
            </p>

            {oauth && (
              <>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <PButton variant="outline" onClick={() => startOAuth('github')} disabled={!!pending}>
                    {pending === 'github' ? <Spinner /> : <GitHubMark />} GitHub
                  </PButton>
                  <PButton variant="outline" onClick={() => startOAuth('google')} disabled={!!pending}>
                    {pending === 'google' ? <Spinner /> : <GoogleMark />} Google
                  </PButton>
                </div>
                <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            <form onSubmit={submit} noValidate className={oauth ? 'grid gap-4' : 'mt-6 grid gap-4'}>
              {formError && (
                <div role="alert" className="animate-fade-in rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
                  {formError}
                </div>
              )}
              <PField label="Email" htmlFor="login-email" error={fieldErrors.email}>
                <PInput
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  invalid={!!fieldErrors.email}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                />
              </PField>
              <PField label="Password" htmlFor="login-password" error={fieldErrors.password}>
                <PInput
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                />
              </PField>
              <button type="button" onClick={() => setNote('Would navigate to /forgot-password')} className="focus-ring -mt-2 justify-self-end rounded text-xs text-muted-foreground hover:text-foreground">
                Forgot password?
              </button>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="focus-ring h-4 w-4 accent-foreground" />
                Keep me signed in
              </label>
              <PButton type="submit" size="lg" className="w-full" disabled={!!pending}>
                {pending === 'form' && <Spinner />}
                {pending === 'form' ? 'Signing in...' : 'Sign in'}
              </PButton>
              <p aria-live="polite" className="min-h-4 text-center font-mono text-xs text-muted-foreground">{note}</p>
              {forceError && <p className="text-center text-xs text-muted-foreground">Error simulation is on: every submit fails.</p>}
            </form>
          </>
        )}
      </main>
    </div>
  );
}
