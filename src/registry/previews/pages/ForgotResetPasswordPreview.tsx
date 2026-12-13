import { useEffect, useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { BrandMark, PButton, PField, PInput, Spinner, str } from '../kit';

type Step = 'request' | 'sent' | 'reset' | 'done';
const STEPS: { id: Exclude<Step, 'done'>; label: string }[] = [
  { id: 'request', label: 'Request' },
  { id: 'sent', label: 'Email sent' },
  { id: 'reset', label: 'New password' },
];

export function ForgotResetPasswordPreview({ values }: PreviewProps) {
  const controlStep = str(values, 'step', 'request') as Step;
  const [step, setStep] = useState<Step>(controlStep);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [pending, setPending] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resent, setResent] = useState(0);

  useEffect(() => setStep(controlStep), [controlStep]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const sentTo = email.trim() || 'you@company.com';

  const request = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      setStep('sent');
      setCooldown(30);
    }, 700);
  };

  const reset = (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setResetError('Use at least 8 characters.');
    if (password !== confirm) return setResetError('Passwords do not match.');
    setResetError(null);
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      setStep('done');
    }, 700);
  };

  const activeIndex = step === 'done' ? 3 : STEPS.findIndex((s) => s.id === step);

  return (
    <div className="flex h-full min-h-[520px] w-full flex-col bg-background px-6 py-6 text-foreground">
      <BrandMark />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
        <ol className="mb-8 flex gap-1.5" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex-1">
              <span className={cn('block h-1 rounded-full', i <= activeIndex ? 'bg-foreground' : 'bg-border')} aria-hidden />
              <span className={cn('mt-1.5 block text-[11px]', i === activeIndex ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                {s.label}
                {i === activeIndex && <span className="sr-only"> (current step)</span>}
              </span>
            </li>
          ))}
        </ol>

        {step === 'request' && (
          <form onSubmit={request} noValidate className="grid gap-4 animate-fade-in">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter the email you sign in with and we will send a reset link.</p>
            </div>
            <PField label="Email" htmlFor="fr-email" error={emailError}>
              <PInput id="fr-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!emailError} aria-describedby={emailError ? 'fr-email-error' : undefined} />
            </PField>
            <PButton type="submit" size="lg" disabled={pending} className="w-full">
              {pending && <Spinner />}
              {pending ? 'Sending...' : 'Send reset link'}
            </PButton>
          </form>
        )}

        {step === 'sent' && (
          <div role="status" className="animate-fade-in">
            <MailCheck className="h-6 w-6 text-muted-foreground" aria-hidden />
            <h1 className="mt-3 text-2xl font-semibold tracking-tight">Check your email</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              If an account exists for <strong className="text-foreground">{sentTo}</strong>, a reset link is on its way. It expires in 30 minutes.
            </p>
            {resent > 0 && <p className="mt-2 text-xs text-muted-foreground">Link resent ({resent}).</p>}
            <div className="mt-6 flex flex-wrap gap-2">
              <PButton
                variant="outline"
                disabled={cooldown > 0}
                onClick={() => {
                  setResent((n) => n + 1);
                  setCooldown(30);
                }}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}
              </PButton>
              <PButton variant="ghost" onClick={() => setStep('request')}>Use a different email</PButton>
            </div>
            <PButton variant="secondary" size="sm" className="mt-6" onClick={() => setStep('reset')}>
              Simulate opening the email link
            </PButton>
          </div>
        )}

        {step === 'reset' && (
          <form onSubmit={reset} noValidate className="grid gap-4 animate-fade-in">
            <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
            {resetError && <p role="alert" className="rounded-md border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">{resetError}</p>}
            <PField label="New password" htmlFor="fr-new" hint="At least 8 characters.">
              <PInput id="fr-new" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </PField>
            <PField label="Confirm password" htmlFor="fr-confirm">
              <PInput id="fr-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </PField>
            <PButton type="submit" size="lg" disabled={pending} className="w-full">
              {pending && <Spinner />}
              {pending ? 'Saving...' : 'Update password'}
            </PButton>
          </form>
        )}

        {step === 'done' && (
          <div role="status" className="animate-fade-in">
            <h1 className="text-2xl font-semibold tracking-tight">Password updated</h1>
            <p className="mt-2 text-sm text-muted-foreground">Other sessions were signed out. Sign in with your new password.</p>
            <PButton variant="outline" className="mt-6" onClick={() => { setStep('request'); setPassword(''); setConfirm(''); }}>
              Restart flow
            </PButton>
          </div>
        )}
      </main>
    </div>
  );
}
