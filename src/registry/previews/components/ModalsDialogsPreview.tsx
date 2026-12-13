import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { PButton, PField, PInput, bool, str } from '../kit';

/** In-stage modal (absolute, not portaled) so it stays inside the preview frame. */
export function ModalsDialogsPreview({ values }: PreviewProps) {
  const preset = str(values, 'preset', 'destructive-confirm');
  const [open, setOpen] = useState(bool(values, 'open'));
  const [result, setResult] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const mounted = useRef(false);

  useEffect(() => setOpen(bool(values, 'open')), [values]);
  useEffect(() => {
    setTyped('');
    setName('');
    setNameError(null);
  }, [preset, open]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (open) dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    else triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  const close = (outcome: string) => {
    setResult(outcome);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close('Dismissed with Escape');
    }
    if (e.key === 'Tab') {
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])');
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const destructive = preset === 'destructive-confirm';
  const form = preset === 'form-modal';

  return (
    <div className="relative flex min-h-[360px] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <PButton ref={triggerRef} variant={destructive ? 'destructive' : form ? 'primary' : 'outline'} onClick={() => setOpen(true)}>
          {destructive ? 'Delete project' : form ? 'Invite teammate' : 'View release notes'}
        </PButton>
        {result && <p className="text-xs text-muted-foreground" role="status">{result}</p>}
      </div>

      {open && (
        <div className="animate-fade-in absolute inset-0 z-10 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && close('Dismissed by backdrop click')}>
          <div
            ref={dialogRef}
            role={destructive ? 'alertdialog' : 'dialog'}
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            onKeyDown={onKeyDown}
            className="animate-pop-in w-full max-w-[420px] rounded-xl border border-border bg-surface shadow-[0_24px_48px_-12px_rgba(0,0,0,0.35)]"
          >
            <div className="relative p-5">
              <button type="button" onClick={() => close('Closed')} aria-label="Close" className="focus-ring absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                <X size={15} aria-hidden />
              </button>
              <h2 id={titleId} className="pr-8 text-base font-semibold">
                {destructive ? 'Delete acme-web?' : form ? 'Invite a teammate' : 'Release 2.4'}
              </h2>
              <p id={descId} className="mt-1.5 text-sm text-muted-foreground">
                {destructive
                  ? 'Deployments, domains and environment variables are removed permanently.'
                  : form
                    ? 'They get an email with a link to join this workspace.'
                    : 'Preview deployments now keep logs for 30 days, and builds start faster on cached dependencies.'}
              </p>
              {destructive && (
                <div className="mt-4 grid gap-1.5">
                  <label htmlFor={inputId} className="text-sm">
                    Type <span className="font-mono font-semibold">acme-web</span> to confirm
                  </label>
                  <PInput id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="font-mono" />
                </div>
              )}
              {form && (
                <form
                  id={`${inputId}-form`}
                  className="mt-4"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name)) return setNameError('Enter a valid email address.');
                    close(`Invitation sent to ${name}`);
                  }}
                >
                  <PField label="Email" htmlFor={inputId} error={nameError}>
                    <PInput id={inputId} data-autofocus type="email" value={name} invalid={Boolean(nameError)} aria-describedby={nameError ? `${inputId}-error` : undefined} onChange={(e) => { setName(e.target.value); setNameError(null); }} placeholder="dev@example.com" />
                  </PField>
                </form>
              )}
            </div>
            <div className="flex justify-end gap-2 rounded-b-xl border-t border-border bg-surface-subtle px-5 py-3">
              <PButton variant="outline" size="sm" data-autofocus={destructive || !form ? true : undefined} onClick={() => close('Cancelled')}>
                {form || destructive ? 'Cancel' : 'Close'}
              </PButton>
              {destructive && (
                <PButton variant="destructive" size="sm" disabled={typed !== 'acme-web'} onClick={() => close('Project deleted (simulated)')}>
                  Delete project
                </PButton>
              )}
              {form && (
                <PButton type="submit" form={`${inputId}-form`} size="sm">
                  Send invite
                </PButton>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
