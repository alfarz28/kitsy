import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { BrandMark, PButton, PField, PInput, Spinner, bool } from '../kit';

const LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const BAR = ['bg-border', 'bg-danger-solid', 'bg-warning', 'bg-success/70', 'bg-success'];
/** Addresses treated as already registered, so the duplicate path can be tried. */
const TAKEN = ['taken@example.com'];

function scorePassword(p: string) {
  const missing = [
    [p.length >= 12, 'Use 12 or more characters'],
    [/[a-z]/.test(p) && /[A-Z]/.test(p), 'Mix upper and lower case'],
    [/\d/.test(p), 'Add a number'],
    [/[^A-Za-z0-9]/.test(p), 'Add a symbol'],
  ]
    .filter(([ok]) => !ok)
    .map(([, msg]) => msg as string);
  const score = p.length < 8 ? 0 : Math.max(1, 4 - missing.length);
  return { score, label: LABELS[score], hint: missing[0] };
}

type Errors = Partial<Record<'name' | 'email' | 'password', string>>;

export function RegisterPagePreview({ values }: PreviewProps) {
  const showMeter = bool(values, 'meter');
  const showCompany = bool(values, 'company');
  const [form, setForm] = useState({ name: '', email: '', company: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState(false);
  const strength = scorePassword(form.password);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    else if (strength.score < 2) next.password = 'Choose a stronger password.';
    setErrors(next);
    const first = (['name', 'email', 'password'] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(`reg-${first}`)?.focus();
      return;
    }
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      if (TAKEN.includes(form.email.trim().toLowerCase())) {
        setErrors({ email: 'An account with this email already exists.' });
        document.getElementById('reg-email')?.focus();
      } else setCreated(true);
    }, 900);
  };

  const helpText = errors.password ?? (form.password ? `${strength.label}${strength.hint ? `. ${strength.hint}.` : '.'}` : 'At least 8 characters.');

  return (
    <div className="flex h-full min-h-[600px] w-full flex-col bg-background px-6 py-6 text-foreground">
      <BrandMark />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
        {created ? (
          <div role="status" className="animate-fade-in">
            <h1 className="text-2xl font-semibold tracking-tight">Verify your email</h1>
            <p className="mt-1 text-sm text-muted-foreground">Preview only: a real app would send a link to {form.email.trim()}.</p>
            <PButton variant="outline" className="mt-5" onClick={() => { setCreated(false); setForm({ name: '', email: '', company: '', password: '' }); }}>
              Start over
            </PButton>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Try <span className="font-mono">taken@example.com</span> to see the duplicate email path.</p>
            <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
              <PField label="Full name" htmlFor="reg-name" error={errors.name}>
                <PInput id="reg-name" autoComplete="name" value={form.name} onChange={set('name')} invalid={!!errors.name} aria-describedby={errors.name ? 'reg-name-error' : undefined} />
              </PField>
              <PField label="Work email" htmlFor="reg-email" error={errors.email}>
                <PInput id="reg-email" type="email" autoComplete="email" value={form.email} onChange={set('email')} invalid={!!errors.email} aria-describedby={errors.email ? 'reg-email-error' : undefined} />
              </PField>
              {showCompany && (
                <PField label={<>Company <span className="font-normal text-muted-foreground">(optional)</span></>} htmlFor="reg-company">
                  <PInput id="reg-company" autoComplete="organization" value={form.company} onChange={set('company')} />
                </PField>
              )}
              <div className="grid gap-1.5">
                <label htmlFor="reg-password" className="text-sm font-medium">Password</label>
                <PInput
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set('password')}
                  invalid={!!errors.password}
                  aria-describedby="reg-password-help"
                />
                {showMeter && (
                  <div className="flex gap-1" aria-hidden>
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', strength.score >= i ? BAR[strength.score] : 'bg-border')} />
                    ))}
                  </div>
                )}
                <p id="reg-password-help" aria-live="polite" className={cn('text-xs', errors.password ? 'text-danger' : 'text-muted-foreground')}>
                  {showMeter || errors.password ? helpText : 'At least 8 characters.'}
                </p>
              </div>
              <PButton type="submit" size="lg" className="w-full" disabled={pending}>
                {pending && <Spinner />}
                {pending ? 'Creating account...' : 'Create account'}
              </PButton>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
