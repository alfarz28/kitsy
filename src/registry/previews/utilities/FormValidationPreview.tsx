import { useEffect, useState, type FormEvent } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, PField, PInput, Spinner, str } from '../kit';

type Values = { email: string; role: string; seats: string; message: string };
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

const INITIAL: Values = { email: '', role: 'member', seats: '1', message: '' };
const ORDER: Field[] = ['email', 'role', 'seats', 'message'];
/** Pretend these already belong to the workspace, so the server-only rule can fire. */
const EXISTING = ['jordan@example.com'];

/** Mirrors InviteSchema from the TS tab. */
function validate(v: Values): Errors {
  const e: Errors = {};
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (!['admin', 'member', 'viewer'].includes(v.role)) e.role = 'Choose a role.';
  const n = Number(v.seats);
  if (v.seats.trim() === '' || !Number.isInteger(n)) e.seats = 'Use a whole number.';
  else if (n < 1) e.seats = 'At least 1 seat.';
  else if (n > 50) e.seats = 'At most 50 seats per invite.';
  if (v.message.trim().length > 280) e.message = 'Keep the message under 280 characters.';
  return e;
}

const selectClass = 'focus-ring h-10 w-full rounded-md border border-border bg-surface px-3 text-sm';

export function FormValidationPreview({ values: controls }: PreviewProps) {
  const mode = str(controls, 'mode', 'submit');
  const [values, setValues] = useState<Values>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [response, setResponse] = useState<{ status: number; body: unknown } | null>(null);

  useEffect(() => {
    setErrors({});
    setSubmitted(false);
    setResponse(null);
  }, [mode]);

  const set = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // After the first submit, always revalidate so errors clear as soon as they are fixed.
    if (mode === 'change' || submitted) setErrors(validate(next));
  };

  const blur = (field: Field) => {
    if (mode !== 'blur') return;
    const fieldError = validate(values)[field];
    setErrors((e) => ({ ...e, [field]: fieldError }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(values);
    setErrors(found);
    const first = ORDER.find((f) => found[f]);
    if (first) {
      document.getElementById(`fv-${first}`)?.focus();
      setResponse(null);
      return;
    }
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      const email = values.email.trim().toLowerCase();
      if (EXISTING.includes(email)) {
        setErrors({ email: 'This person is already a member.' });
        setResponse({ status: 422, body: { title: 'Unprocessable Content', status: 422, errors: { email: 'This person is already a member.' } } });
        document.getElementById('fv-email')?.focus();
      } else {
        setResponse({ status: 201, body: { invited: email, role: values.role, seats: Number(values.seats) } });
      }
    }, 600);
  };

  const described = (f: Field) => (errors[f] ? `fv-${f}-error` : undefined);
  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div className="grid w-full max-w-3xl gap-4 @2xl:grid-cols-[1fr_1fr]">
      <form onSubmit={submit} noValidate className="grid content-start gap-4 rounded-lg border border-border bg-surface p-4">
        <PField label="Email" htmlFor="fv-email" error={errors.email}>
          <PInput id="fv-email" type="email" autoComplete="off" value={values.email} onChange={(e) => set('email', e.target.value)} onBlur={() => blur('email')} invalid={!!errors.email} aria-describedby={described('email')} />
        </PField>
        <div className="grid grid-cols-2 gap-3">
          <PField label="Role" htmlFor="fv-role" error={errors.role}>
            <select id="fv-role" value={values.role} onChange={(e) => set('role', e.target.value)} onBlur={() => blur('role')} className={selectClass}>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
          </PField>
          <PField label="Seats" htmlFor="fv-seats" error={errors.seats}>
            <PInput id="fv-seats" type="number" inputMode="numeric" value={values.seats} onChange={(e) => set('seats', e.target.value)} onBlur={() => blur('seats')} invalid={!!errors.seats} aria-describedby={described('seats')} />
          </PField>
        </div>
        <PField label={<>Message <span className="font-normal text-muted-foreground">(optional)</span></>} htmlFor="fv-message" error={errors.message}>
          <textarea
            id="fv-message"
            rows={3}
            value={values.message}
            onChange={(e) => set('message', e.target.value)}
            onBlur={() => blur('message')}
            aria-invalid={!!errors.message || undefined}
            aria-describedby={described('message')}
            className={cn('focus-ring rounded-md border bg-surface px-3 py-2 text-sm', errors.message ? 'border-danger' : 'border-border')}
          />
        </PField>
        <p className="-mt-2 text-right text-xs tabular-nums text-muted-foreground">{values.message.trim().length}/280</p>
        <div className="flex flex-wrap items-center gap-2">
          <PButton type="submit" disabled={pending}>
            {pending && <Spinner />}
            Send invite
          </PButton>
          <PButton variant="ghost" onClick={() => { setValues(INITIAL); setErrors({}); setSubmitted(false); setResponse(null); }}>Reset</PButton>
        </div>
        <p className="text-xs text-muted-foreground">Try <span className="font-mono">jordan@example.com</span> to trigger the server-only duplicate rule.</p>
      </form>

      <div className="space-y-3 font-mono text-[12px]">
        <div className="rounded-lg border border-border bg-code-bg">
          <p className="border-b border-border px-3 py-2 text-muted-foreground">
            errors <span className={cn('ml-1 rounded px-1', errorCount ? 'bg-danger-bg text-danger' : 'bg-success-bg text-success')}>{errorCount}</span>
          </p>
          <pre className="overflow-x-auto p-3 leading-relaxed scrollbar-thin" aria-live="polite">{JSON.stringify(Object.fromEntries(Object.entries(errors).filter(([, v]) => v)), null, 2)}</pre>
        </div>
        <div className="rounded-lg border border-border bg-code-bg">
          <p className="border-b border-border px-3 py-2 text-muted-foreground">
            server response{' '}
            {response && <span className={cn('ml-1 rounded px-1', response.status < 300 ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger')}>{response.status}</span>}
          </p>
          <pre className="overflow-x-auto p-3 leading-relaxed scrollbar-thin">{response ? JSON.stringify(response.body, null, 2) : '// not sent: the client blocks invalid submits'}</pre>
        </div>
      </div>
    </div>
  );
}
