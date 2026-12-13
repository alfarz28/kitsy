import { useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { FLUID_TYPE, TIERS, clampCss, maxFor, mediaRule, resolveFluid, type TierId } from './tiers';

interface Props {
  initialTier?: TierId;
  approach?: 'up' | 'down';
}

/** Pick a tier and see its columns, gutter, container, fluid type sizes and the exact query to write. */
export function BreakpointInspector({ initialTier = 'lg', approach = 'up' }: Props) {
  const [id, setId] = useState<TierId>(initialTier);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = TIERS.findIndex((t) => t.id === id);
  const tier = TIERS[index];
  const max = maxFor(id);
  const rule = mediaRule(id, approach);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + TIERS.length) % TIERS.length;
    setId(TIERS[next].id);
    refs.current[next]?.focus();
  };

  // The ruler spans 0..1920px; each tier occupies [min, next.min).
  const RULER = 1920;

  return (
    <div className="@container w-full max-w-4xl">
      <div role="radiogroup" aria-label="Screen tier" className="grid grid-cols-3 gap-1.5 @md:grid-cols-6">
        {TIERS.map((t, i) => {
          const selected = t.id === id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setId(t.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                'focus-ring rounded-lg border px-2 py-2 text-left transition-colors',
                selected ? 'border-foreground bg-foreground text-background' : 'border-border bg-surface text-foreground hover:border-border-strong',
              )}
            >
              <span className="block font-mono text-[13px] font-semibold">{t.id}</span>
              <span className={cn('block font-mono text-[10.5px]', selected ? 'opacity-80' : 'text-muted-foreground')}>{t.min === 0 ? '< 640px' : `${t.min}px+`}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 overflow-hidden rounded-md border border-border bg-surface" aria-hidden>
        <div className="relative h-6">
          {TIERS.map((t, i) => {
            const end = TIERS[i + 1]?.min ?? RULER;
            return (
              <span
                key={t.id}
                className={cn('absolute inset-y-0 border-r border-border transition-colors', t.id === id ? 'bg-foreground/15' : 'bg-transparent')}
                style={{ left: `${(t.min / RULER) * 100}%`, width: `${((end - t.min) / RULER) * 100}%` }}
              >
                <span className="absolute left-1 top-1/2 -translate-y-1/2 font-mono text-[9.5px] text-muted-foreground">{t.id}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold text-foreground">
                {tier.label} <span className="font-mono text-muted-foreground">({tier.id})</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{tier.devices}</p>
            </div>
            <span className="shrink-0 rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-foreground">
              {tier.min}px{max === null ? '+' : ` to ${Math.floor(max)}px`}
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Columns</dt>
              <dd className="mt-0.5 font-mono text-base font-semibold text-foreground">{tier.columns}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Gutter</dt>
              <dd className="mt-0.5 font-mono text-base font-semibold text-foreground">{tier.gutter}px</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Container</dt>
              <dd className="mt-0.5 font-mono text-base font-semibold text-foreground">{tier.container ? `${tier.container}px` : 'fluid'}</dd>
            </div>
          </dl>
          <div className="mt-4 flex h-16 rounded-md bg-muted/60 p-1.5" style={{ gap: Math.max(2, tier.gutter / 6) }} aria-label={`${tier.columns} column grid`} role="img">
            {Array.from({ length: tier.columns }, (_, i) => (
              <span key={i} className="flex-1 rounded-sm bg-info-bg ring-1 ring-inset ring-info/30" />
            ))}
          </div>
          <div className="mt-4 grid gap-1.5">
            <p className="font-mono text-[10.5px] text-muted-foreground">CSS</p>
            <code className="block overflow-x-auto whitespace-pre rounded-md bg-code-bg px-2.5 py-2 font-mono text-[12px] text-foreground">{rule.css}</code>
            <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">SCSS</p>
            <code className="block overflow-x-auto whitespace-pre rounded-md bg-code-bg px-2.5 py-2 font-mono text-[12px] text-foreground">{rule.scss}</code>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[13px] font-semibold text-foreground">Fluid type at {tier.sample}px</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Sizes resolved from each clamp() for a typical {tier.id} viewport.</p>
          <ul className="mt-4 grid gap-3">
            {FLUID_TYPE.map((s) => {
              const px = resolveFluid(s, tier.sample);
              return (
                <li key={s.token} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2 font-mono text-[10.5px] text-muted-foreground">
                    <span>{s.token}</span>
                    <span className="tabular-nums text-foreground">{px.toFixed(1)}px</span>
                  </div>
                  <p className="truncate font-semibold leading-tight text-foreground" style={{ fontSize: Math.min(px, 44) }}>
                    {s.token === '--text-body' ? 'Body copy stays readable' : 'Screen breakdown'}
                  </p>
                  <code className="block truncate font-mono text-[10.5px] text-muted-foreground">{clampCss(s)}</code>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
