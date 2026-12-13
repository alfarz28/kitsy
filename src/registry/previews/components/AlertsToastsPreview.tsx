import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, str } from '../kit';

type Tone = 'info' | 'success' | 'warning' | 'error';

const META: Record<Tone, { icon: typeof Info; box: string; iconColor: string; title: string; body: string }> = {
  info: { icon: Info, box: 'border-info/30 bg-info-bg', iconColor: 'text-info', title: 'Scheduled maintenance', body: 'The dashboard is read-only on Sunday, 02:00 to 03:00 UTC.' },
  success: { icon: CheckCircle2, box: 'border-success/30 bg-success-bg', iconColor: 'text-success', title: 'Deployment promoted', body: 'acme-web is now serving production traffic.' },
  warning: { icon: AlertTriangle, box: 'border-warning/30 bg-warning-bg', iconColor: 'text-warning', title: 'Usage at 90% of plan', body: 'Builds pause when the monthly limit is reached.' },
  error: { icon: XCircle, box: 'border-danger/30 bg-danger-bg', iconColor: 'text-danger', title: 'Payment failed', body: 'Update your card to keep deployments running.' },
};

interface Toast {
  id: number;
  tone: Tone;
}

export function AlertsToastsPreview({ values }: PreviewProps) {
  const mode = str(values, 'mode', 'toast-trigger');
  const severity = str(values, 'severity', 'success') as Tone;

  if (mode === 'inline-alerts') {
    const order: Tone[] = [severity, ...(['info', 'success', 'warning', 'error'] as Tone[]).filter((t) => t !== severity)];
    return (
      <div className="grid w-full max-w-lg gap-2.5">
        {order.map((tone, i) => {
          const m = META[tone];
          const Icon = m.icon;
          return (
            <div key={tone} role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg border p-3.5 text-sm transition-opacity', m.box, i > 0 && 'opacity-60')}>
              <Icon size={16} className={cn('mt-0.5 shrink-0', m.iconColor)} aria-hidden />
              <div>
                <p className="font-medium text-foreground">{m.title}</p>
                <p className="mt-0.5 text-muted-foreground">{m.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return <ToastDemo severity={severity} />;
}

function ToastDemo({ severity }: { severity: Tone }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  return (
    <div className="relative flex min-h-[320px] w-full flex-col items-center justify-center gap-3">
      <PButton onClick={() => setToasts((all) => [...all, { id: next.current++, tone: severity }].slice(-4))}>Show {severity} toast</PButton>
      <p className="max-w-xs text-center text-xs text-muted-foreground">
        Stacks up to four. Errors stay until closed; others leave after 5 seconds. Hover a toast to pause it.
      </p>
      {toasts.length > 0 && (
        <button type="button" onClick={() => setToasts([])} className="focus-ring rounded text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Clear all
        </button>
      )}
      <ol aria-label="Notifications" className="absolute bottom-0 right-0 flex w-[min(340px,100%)] flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </ol>
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const m = META[toast.tone];
  const Icon = m.icon;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(toast.tone === 'error' ? 0 : 5000);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!remaining.current || paused) return;
    startedAt.current = Date.now();
    const id = window.setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      window.clearTimeout(id);
      remaining.current = Math.max(1000, remaining.current - (Date.now() - startedAt.current));
    };
  }, [paused, toast.id, onDismiss]);

  return (
    <li
      role={toast.tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="animate-toast-in flex gap-3 rounded-lg border border-border bg-surface p-3.5 text-sm shadow-[0_12px_28px_-10px_rgba(0,0,0,0.3)]"
    >
      <Icon size={16} className={cn('mt-0.5 shrink-0', m.iconColor)} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{m.title}</p>
        <p className="mt-0.5 text-muted-foreground">{m.body}</p>
        {paused && remaining.current > 0 && <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">paused</p>}
      </div>
      <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification" className="focus-ring inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
        <X size={14} aria-hidden />
      </button>
    </li>
  );
}
