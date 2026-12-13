import { useState, type KeyboardEvent } from 'react';
import { Monitor, Moon, RotateCw, Sun } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, str } from '../kit';

type Preference = 'light' | 'dark' | 'system';

const OPTIONS: { value: Preference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/**
 * Runs the real algorithm against an in-memory storage object and a mock <html>,
 * so the preview never touches this site's own theme.
 */
export function DarkModeManagerPreview({ values }: PreviewProps) {
  const osDark = str(values, 'system', 'light') === 'dark';
  const [storage, setStorage] = useState<Record<string, string>>({});
  const [reloads, setReloads] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const stored = storage.theme;
  const preference: Preference = stored === 'light' || stored === 'dark' ? stored : 'system';
  const resolved = preference === 'system' ? (osDark ? 'dark' : 'light') : preference;

  const setPreference = (p: Preference) => {
    setStorage((s) => {
      const next = { ...s };
      if (p === 'system') delete next.theme;
      else next.theme = p;
      return next;
    });
    setLog((l) => [p === 'system' ? "localStorage.removeItem('theme')" : `localStorage.setItem('theme', '${p}')`, ...l].slice(0, 3));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = OPTIONS.findIndex((o) => o.value === preference);
    const next = OPTIONS[(i + (e.key === 'ArrowRight' ? 1 : OPTIONS.length - 1)) % OPTIONS.length];
    setPreference(next.value);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus();
  };

  return (
    <div className="grid w-full max-w-3xl gap-4 @2xl:grid-cols-2">
      <div className="space-y-3">
        <div role="radiogroup" aria-label="Theme" onKeyDown={onKey} className="inline-flex gap-1 rounded-lg border border-border bg-surface-subtle p-1">
          {OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              data-value={value}
              aria-checked={preference === value}
              tabIndex={preference === value ? 0 : -1}
              onClick={() => setPreference(value)}
              className={cn('focus-ring inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm', preference === value ? 'bg-background font-medium text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </button>
          ))}
        </div>

        <div
          key={reloads}
          className={cn('animate-fade-in overflow-hidden rounded-lg border border-border', resolved === 'dark' ? 'preview-dark' : 'preview-light')}
          aria-label={`Sample page rendered in ${resolved} theme`}
          role="img"
        >
          <div className="bg-background p-4 text-foreground">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-sm font-semibold">Acme</span>
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{resolved}</span>
            </div>
            <p className="mt-3 text-sm font-medium">Sample page</p>
            <p className="text-xs text-muted-foreground">Components read CSS variables only, so one class flips everything.</p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-md bg-primary px-2.5 py-1 text-xs text-primary-foreground">Primary</span>
              <span className="rounded-md border border-border px-2.5 py-1 text-xs">Outline</span>
            </div>
          </div>
        </div>

        <PButton variant="outline" size="sm" onClick={() => { setReloads((n) => n + 1); setLog((l) => ['reload: head script ran before first paint', ...l].slice(0, 3)); }}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden /> Simulate reload
        </PButton>
      </div>

      <div className="space-y-3 font-mono text-[12px]" aria-live="polite">
        <div className="rounded-lg border border-border bg-code-bg p-3 leading-relaxed">
          <p className="text-muted-foreground">// document.documentElement</p>
          <p>
            classList: <span className="text-foreground">[{resolved === 'dark' ? "'dark'" : ''}]</span>
          </p>
          <p>
            style.colorScheme: <span className="text-success">'{resolved}'</span>
          </p>
          <p className="mt-2 text-muted-foreground">// matchMedia('(prefers-color-scheme: dark)')</p>
          <p>
            matches: <span className="text-foreground">{String(osDark)}</span> <span className="text-muted-foreground">(set by the Simulated OS control)</span>
          </p>
        </div>
        <div className="rounded-lg border border-border bg-code-bg p-3 leading-relaxed">
          <p className="text-muted-foreground">// localStorage</p>
          <pre className="overflow-x-auto scrollbar-thin">{JSON.stringify(storage, null, 2)}</pre>
          <p className="mt-1 text-muted-foreground">{stored ? 'Explicit choice stored.' : 'Nothing stored: System follows the OS live.'}</p>
        </div>
        <div className="min-h-16 rounded-lg border border-border p-3">
          {log.length ? log.map((l, i) => <p key={`${l}-${i}`} className={i ? 'text-muted-foreground' : ''}>{l}</p>) : <p className="text-muted-foreground">Pick a theme or flip the OS setting.</p>}
        </div>
      </div>
    </div>
  );
}
