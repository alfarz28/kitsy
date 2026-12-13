import { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { clonePresetConfig } from '@/features/rbac-studio/presets';
import { evaluate } from '@/features/rbac-studio/evaluator';
import { Select } from '@/components/ui/Select';
import { PButton, Spinner, bool } from '../kit';

const ENDPOINTS = [
  { method: 'GET', path: '/api/projects', action: 'read', resource: 'projects' },
  { method: 'POST', path: '/api/projects', action: 'create', resource: 'projects' },
  { method: 'DELETE', path: '/api/projects/p_42', action: 'delete', resource: 'projects' },
  { method: 'GET', path: '/api/billing', action: 'read', resource: 'billing' },
  { method: 'PATCH', path: '/api/billing', action: 'update', resource: 'billing' },
  { method: 'POST', path: '/api/users/invite', action: 'create', resource: 'users' },
] as const;

const SUCCESS: Record<string, { status: number; body: unknown }> = {
  'GET /api/projects': { status: 200, body: [{ id: 'p_42', name: 'Billing migration' }] },
  'POST /api/projects': { status: 201, body: { id: 'p_43', name: 'Untitled project' } },
  'DELETE /api/projects/p_42': { status: 204, body: null },
  'GET /api/billing': { status: 200, body: { plan: 'team', seats: 8 } },
  'PATCH /api/billing': { status: 200, body: { updated: true } },
  'POST /api/users/invite': { status: 201, body: { invited: 'new.user@example.com' } },
};

interface Result {
  status: number;
  contentType: string;
  body: unknown;
  ms: number;
}

const METHOD_COLOR: Record<string, string> = {
  GET: 'text-info',
  POST: 'text-success',
  PATCH: 'text-warning',
  DELETE: 'text-danger',
};

export function BackendRbacMiddlewarePreview({ values }: PreviewProps) {
  const authenticated = bool(values, 'authenticated');
  const config = useMemo(() => clonePresetConfig('saas'), []);
  const [role, setRole] = useState('member');
  const [endpointIdx, setEndpointIdx] = useState(2);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const ep = ENDPOINTS[endpointIdx];

  const send = () => {
    setPending(true);
    setResult(null);
    const started = performance.now();
    window.setTimeout(() => {
      let r: Omit<Result, 'ms'>;
      if (!authenticated) {
        r = { status: 401, contentType: 'application/problem+json', body: { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'Sign in to continue.' } };
      } else if (!evaluate(config, role, ep.action, ep.resource).allowed) {
        r = {
          status: 403,
          contentType: 'application/problem+json',
          body: { type: 'about:blank', title: 'Forbidden', status: 403, detail: `Missing permission ${ep.resource}:${ep.action}.`, required: `${ep.resource}:${ep.action}` },
        };
      } else {
        const ok = SUCCESS[`${ep.method} ${ep.path}`];
        r = { status: ok.status, contentType: 'application/json', body: ok.body };
      }
      setResult({ ...r, ms: Math.round(performance.now() - started) });
      setPending(false);
    }, 350);
  };

  const statusTone = !result ? '' : result.status < 300 ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger';
  const statusText: Record<number, string> = { 200: 'OK', 201: 'Created', 204: 'No Content', 401: 'Unauthorized', 403: 'Forbidden' };

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="rounded-lg border border-border bg-surface">
        <div className="flex flex-col gap-2 border-b border-border p-3 @md:flex-row @md:items-center">
          <label className="sr-only" htmlFor="be-endpoint">Endpoint</label>
          <Select
            id="be-endpoint"
            value={String(endpointIdx)}
            onChange={(v) => {
              setEndpointIdx(Number(v));
              setResult(null);
            }}
            options={ENDPOINTS.map((e, i) => ({ value: String(i), label: `${e.method} ${e.path}` }))}
            className="min-w-0 flex-1"
            triggerClassName="font-mono text-[13px]"
            size="md"
          />
          <PButton onClick={send} disabled={pending}>
            {pending ? <Spinner /> : <Send className="h-3.5 w-3.5" aria-hidden />}
            Send
          </PButton>
        </div>
        <div className="space-y-1 px-3 py-2.5 font-mono text-[12px] text-muted-foreground">
          <p>
            <span className={cn('font-semibold', METHOD_COLOR[ep.method])}>{ep.method}</span> {ep.path}
          </p>
          <p>
            Cookie:{' '}
            {authenticated ? (
              <>
                session=<span className="text-foreground">jwt(role=</span>
                <label htmlFor="be-role" className="sr-only">Role claim</label>
                <Select id="be-role" value={role} onChange={(v) => { setRole(v); setResult(null); }} options={config.roles.map((r) => ({ value: r.id, label: r.id }))} className="align-middle" triggerClassName="h-6 font-mono" menuMinWidth={140} />
                <span className="text-foreground">)</span>
              </>
            ) : (
              <span className="italic">none (toggle Send session cookie)</span>
            )}
          </p>
          <p>
            Guard: <span className="text-foreground">requirePermission('{ep.action}', '{ep.resource}')</span>
          </p>
        </div>
      </div>

      <div className="min-h-36 rounded-lg border border-border bg-code-bg" aria-live="polite">
        {result ? (
          <div className="animate-fade-in">
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 font-mono text-[12px]">
              <span className={cn('rounded px-1.5 py-0.5 font-semibold', statusTone)}>
                {result.status} {statusText[result.status]}
              </span>
              <span className="text-muted-foreground">{result.contentType}</span>
              <span className="ml-auto text-muted-foreground">{result.ms} ms (simulated)</span>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed scrollbar-thin">
              {result.body === null ? '(empty body)' : JSON.stringify(result.body, null, 2)}
            </pre>
          </div>
        ) : (
          <p className="p-3 font-mono text-[12px] text-muted-foreground">{pending ? 'Waiting for response...' : 'Pick an endpoint and role, then Send.'}</p>
        )}
      </div>
    </div>
  );
}
