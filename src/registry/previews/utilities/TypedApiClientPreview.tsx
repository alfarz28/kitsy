import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, Spinner, str } from '../kit';

type Scenario = '200' | '401' | '500' | 'timeout';

type Outcome =
  | { ok: true; status: number; data: unknown; ms: number }
  | { ok: false; kind: 'http' | 'timeout' | 'aborted'; status?: number; message: string; ms: number };

const TIMEOUT_MS = 2000;

/** Runs a fake request against an in-memory "server" with the real client's error taxonomy. */
function simulate(scenario: Scenario, signal: AbortSignal): Promise<Outcome> {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  return new Promise((resolve) => {
    const latency = scenario === 'timeout' ? TIMEOUT_MS * 3 : 450;
    const done = window.setTimeout(() => {
      window.clearTimeout(timer);
      if (scenario === '200') resolve({ ok: true, status: 200, data: [{ id: 'p_42', name: 'Billing migration' }, { id: 'p_43', name: 'SSO rollout' }], ms: elapsed() });
      else if (scenario === '401') resolve({ ok: false, kind: 'http', status: 401, message: 'Sign in to continue.', ms: elapsed() });
      else resolve({ ok: false, kind: 'http', status: 500, message: '500 Internal Server Error', ms: elapsed() });
    }, latency);
    const timer = window.setTimeout(() => {
      window.clearTimeout(done);
      resolve({ ok: false, kind: 'timeout', message: `Request timed out after ${TIMEOUT_MS} ms`, ms: elapsed() });
    }, TIMEOUT_MS);
    signal.addEventListener('abort', () => {
      window.clearTimeout(done);
      window.clearTimeout(timer);
      resolve({ ok: false, kind: 'aborted', message: 'Request was cancelled', ms: elapsed() });
    });
  });
}

const HANDLING: Record<string, string> = {
  success: 'render(result.data)',
  '401': "onUnauthorized() → location.assign('/login')",
  '500': 'show error + Retry button',
  timeout: "error.kind === 'timeout' → offer Retry",
  aborted: 'ignored: a newer request replaced it',
};

export function TypedApiClientPreview({ values }: PreviewProps) {
  const scenario = str(values, 'scenario', '200') as Scenario;
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setOutcome(null);
    return () => controllerRef.current?.abort();
  }, [scenario]);

  const run = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setPending(true);
    setOutcome(null);
    const result = await simulate(scenario, controller.signal);
    if (controllerRef.current !== controller && result.ok === false && result.kind === 'aborted') return;
    setOutcome(result);
    setPending(false);
  };

  const handlingKey = !outcome ? null : outcome.ok ? 'success' : outcome.kind === 'http' ? String(outcome.status) : outcome.kind;

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="rounded-lg border border-border bg-surface p-3">
        <pre className="overflow-x-auto font-mono text-[12px] leading-relaxed scrollbar-thin">
          <span className="text-muted-foreground">const</span> result = <span className="text-muted-foreground">await</span> api.get&lt;Project[]&gt;(<span className="text-success">'/projects'</span>, {'{'} signal, timeoutMs: {TIMEOUT_MS} {'}'});
        </pre>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PButton onClick={run} disabled={pending}>
            {pending ? <Spinner /> : <Play className="h-3.5 w-3.5" aria-hidden />}
            Run request
          </PButton>
          <PButton variant="outline" onClick={() => controllerRef.current?.abort()} disabled={!pending}>
            <Square className="h-3 w-3" aria-hidden /> Abort
          </PButton>
          <span className="text-xs text-muted-foreground">
            Server scenario: <span className="font-mono text-foreground">{scenario}</span> (change it in the controls)
          </span>
        </div>
      </div>

      <div className="min-h-40 rounded-lg border border-border bg-code-bg" aria-live="polite">
        {pending && <p className="p-3 font-mono text-[12px] text-muted-foreground">Pending{scenario === 'timeout' ? `: the server is slow, the client gives up at ${TIMEOUT_MS} ms` : '...'}</p>}
        {!pending && !outcome && <p className="p-3 font-mono text-[12px] text-muted-foreground">Run the request to see the ApiResult.</p>}
        {outcome && (
          <div className="animate-fade-in">
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 font-mono text-[12px]">
              <span className={cn('rounded px-1.5 py-0.5 font-semibold', outcome.ok ? 'bg-success-bg text-success' : outcome.kind === 'aborted' ? 'bg-muted text-muted-foreground' : 'bg-danger-bg text-danger')}>
                ok: {String(outcome.ok)}
              </span>
              <span className="ml-auto text-muted-foreground">{outcome.ms} ms</span>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed scrollbar-thin">
              {JSON.stringify(
                outcome.ok
                  ? { ok: true, status: outcome.status, data: outcome.data }
                  : { ok: false, error: { name: 'ApiError', kind: outcome.kind, ...(outcome.status && { status: outcome.status }), message: outcome.message } },
                null,
                2,
              )}
            </pre>
            {handlingKey && (
              <p className="border-t border-border px-3 py-2 font-mono text-[12px] text-muted-foreground">
                caller: <span className="text-foreground">{HANDLING[handlingKey]}</span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
