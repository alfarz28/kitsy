import { useState } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { BrandMark, bool, str } from '../kit';

type SystemStatus = 'operational' | 'degraded' | 'outage';

const STATUS: Record<SystemStatus, { label: string; dot: string }> = {
  operational: { label: 'All systems normal', dot: 'bg-success' },
  degraded: { label: 'Degraded performance', dot: 'bg-warning' },
  outage: { label: 'Service outage', dot: 'bg-danger-solid' },
};
const ORDER: SystemStatus[] = ['operational', 'degraded', 'outage'];

const GROUPS = [
  { title: 'Product', links: ['Pricing', 'Changelog', 'Roadmap'] },
  { title: 'Developers', links: ['Docs', 'API reference'] },
  { title: 'Legal', links: ['Privacy', 'Terms'] },
];

function FooterLink({ label, onClick }: { label: string; onClick: (label: string) => void }) {
  return (
    <button type="button" onClick={() => onClick(label)} className="focus-ring rounded text-left hover:text-foreground">
      {label}
    </button>
  );
}

export function FooterTemplatesPreview({ values }: PreviewProps) {
  const preset = str(values, 'preset', 'columns');
  const showStatus = bool(values, 'status');
  const [status, setStatus] = useState<SystemStatus>('operational');
  const [event, setEvent] = useState<string | null>(null);
  const go = (label: string) => setEvent(`Navigated to: ${label}`);

  const statusLink = showStatus && (
    <button type="button" onClick={() => go('Status page')} className="focus-ring inline-flex items-center gap-2 rounded text-sm text-muted-foreground hover:text-foreground">
      <span className={cn('h-2 w-2 rounded-full', STATUS[status].dot)} aria-hidden />
      {STATUS[status].label}
    </button>
  );

  return (
    <div className="flex h-full min-h-[440px] w-full flex-col bg-background text-foreground">
      <div className="flex-1 space-y-3 p-5">
        <p className="text-sm text-muted-foreground">Page content placeholder</p>
        <div className="h-20 rounded-lg border border-border bg-surface-subtle" />
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {showStatus && (
            <>
              <span>Simulate status provider:</span>
              {ORDER.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={status === s}
                  onClick={() => setStatus(s)}
                  className={cn('focus-ring rounded-md border px-2 py-1', status === s ? 'border-foreground text-foreground' : 'border-border hover:border-border-strong')}
                >
                  {s}
                </button>
              ))}
            </>
          )}
          <span aria-live="polite" className="font-mono">{event}</span>
        </div>
      </div>

      {preset === 'minimal' ? (
        <footer className="border-t border-border">
          <div className="flex flex-col gap-4 px-5 py-5 text-sm text-muted-foreground @md:flex-row @md:items-center @md:justify-between">
            <p>© {new Date().getFullYear()} Acme</p>
            <nav aria-label="Footer (preview)" className="flex flex-wrap gap-x-5 gap-y-2">
              {['Privacy', 'Terms', 'Contact'].map((l) => <FooterLink key={l} label={l} onClick={go} />)}
            </nav>
            {statusLink}
          </div>
        </footer>
      ) : (
        <footer className="border-t border-border">
          <div className="grid gap-8 px-5 py-8 @md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="space-y-3">
              <BrandMark />
              <p className="max-w-xs text-sm text-muted-foreground">One-line description of what your product does.</p>
              {statusLink}
            </div>
            {GROUPS.map((g) => (
              <nav key={g.title} aria-label={`${g.title} (preview)`}>
                <p className="text-sm font-medium">{g.title}</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {g.links.map((l) => <li key={l}><FooterLink label={l} onClick={go} /></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">© {new Date().getFullYear()} Acme. All rights reserved.</p>
        </footer>
      )}
    </div>
  );
}
