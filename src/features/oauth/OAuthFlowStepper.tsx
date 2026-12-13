import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';
import { buildFlowSteps, generateFlowSecrets } from './flow';

interface Props {
  pkce?: boolean;
  scopes?: string;
  initialStep?: number;
}

// Server render and first paint use these; real random values are generated in the browser after mount.
const PLACEHOLDER = { state: '<generated in your browser>', verifier: '<generated in your browser>', challenge: '<sha256 of verifier>' };

/** Walk through Google sign-in one hop at a time, with the exact request, cookies and checks for each hop. */
export function OAuthFlowStepper({ pkce = true, scopes = 'openid email profile', initialStep = 0 }: Props) {
  const [active, setActive] = useState(initialStep);
  const [secrets, setSecrets] = useState(PLACEHOLDER);
  const [error, setError] = useState<string | null>(null);

  const regenerate = useCallback(() => {
    if (typeof crypto === 'undefined' || !crypto.subtle) {
      setError('Web Crypto is unavailable here, so example values are shown.');
      return;
    }
    generateFlowSecrets()
      .then((s) => {
        setSecrets(s);
        setError(null);
      })
      .catch(() => setError('Could not generate values in this browser.'));
  }, []);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const steps = useMemo(() => buildFlowSteps({ pkce, scopes, ...secrets }), [pkce, scopes, secrets]);
  const step = steps[active];
  const last = steps.length - 1;

  return (
    <div className="@container w-full max-w-4xl rounded-xl border border-border bg-surface">
      <div className="grid @2xl:grid-cols-[230px_minmax(0,1fr)]">
        <ol className="grid gap-0.5 border-b border-border p-2 @2xl:border-b-0 @2xl:border-r" aria-label="OAuth steps">
          {steps.map((s, i) => {
            const current = i === active;
            const done = i < active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={current ? 'step' : undefined}
                  className={cn(
                    'focus-ring flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors',
                    current ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[10.5px]',
                      current ? 'border-foreground bg-foreground text-background' : done ? 'border-foreground/40 text-foreground' : 'border-border',
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 truncate">{s.title}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="min-w-0 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[10.5px] text-muted-foreground">
                Step {active + 1} of {steps.length} · {step.actor}
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-foreground">{step.title}</p>
            </div>
            <button
              type="button"
              onClick={regenerate}
              className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] text-foreground transition-colors hover:bg-muted active:bg-border"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              New state{pkce ? ' & verifier' : ''}
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{step.summary}</p>
          {error && (
            <p role="status" className="mt-2 rounded-md bg-warning-bg px-2.5 py-1.5 text-[12px] text-warning">
              {error}
            </p>
          )}

          <p className="mt-4 font-mono text-[10.5px] text-muted-foreground">{step.payloadLabel}</p>
          <pre
            data-lenis-prevent
            className="mt-1 max-h-64 overflow-auto rounded-md bg-code-bg px-3 py-2.5 font-mono text-[11.5px] leading-5 text-foreground"
            tabIndex={0}
            aria-label={`${step.payloadLabel} for step ${active + 1}`}
          >
            {step.payload}
          </pre>
          <p className="mt-1.5 text-[11.5px] text-muted-foreground">
            Client ID, code and claims are examples.{' '}
            {secrets === PLACEHOLDER ? 'State and verifier are generated after the page loads.' : 'State and verifier are real random values made on this page.'}
          </p>

          <ul className="mt-3 grid gap-1.5">
            {step.checks.map((c) => (
              <li key={c} className="flex gap-2 text-[12.5px] leading-5 text-foreground">
                <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground/60" />
                {c}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              className="focus-ring inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-[13px] text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              Back
            </button>
            <button
              type="button"
              onClick={() => setActive((i) => (i === last ? 0 : i + 1))}
              className="focus-ring inline-flex h-8 items-center gap-1 rounded-md bg-foreground px-3 text-[13px] font-medium text-background transition-opacity hover:opacity-90 active:opacity-80"
            >
              {active === last ? 'Start over' : 'Next step'}
              {active !== last && <ChevronRight className="h-4 w-4" aria-hidden />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
