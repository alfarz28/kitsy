import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { getModule } from '@/registry';
import { StackIcon } from '@/components/module/StackIcon';
import { cn } from '@/lib/cn';
import { SCAFFOLDING_PATHS, type PathStep } from './paths';
import { useSwapTransition } from './motion';

function stepLink(step: PathStep): { to: string; label: string } {
  if (step.target.kind === 'studio') return { to: step.target.to, label: step.target.label };
  return { to: `/modules/${step.target.slug}`, label: getModule(step.target.slug)?.title ?? step.target.slug };
}

export function PathsExplorer() {
  const [activeId, setActiveId] = useState(SCAFFOLDING_PATHS[0].id);
  const active = SCAFFOLDING_PATHS.find((p) => p.id === activeId) ?? SCAFFOLDING_PATHS[0];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stepsRef = useRef<HTMLOListElement>(null);
  useSwapTransition(stepsRef, active.id);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = SCAFFOLDING_PATHS.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setActiveId(SCAFFOLDING_PATHS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Scaffolding paths" className="flex flex-wrap gap-2">
        {SCAFFOLDING_PATHS.map((p, i) => {
          const selected = p.id === active.id;
          return (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`path-tab-${p.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="path-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(p.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                'focus-ring inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors',
                selected ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-border-strong hover:text-foreground',
              )}
            >
              <span className="flex items-center -space-x-1">
                {p.stacks.map((s) => (
                  <span key={s} className={cn('flex rounded-full p-0.5', selected ? 'bg-background' : 'bg-transparent')}>
                    <StackIcon stack={s} size={14} className={selected ? 'text-foreground' : undefined} />
                  </span>
                ))}
              </span>
              {p.label}
            </button>
          );
        })}
      </div>

      <div id="path-panel" role="tabpanel" aria-labelledby={`path-tab-${active.id}`} className="mt-6">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{active.summary}</p>
        <ol ref={stepsRef} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {active.steps.map((step, i) => {
            const link = stepLink(step);
            return (
              <li key={`${active.id}-${i}`} className="min-w-0">
                <Link
                  to={link.to}
                  className="focus-ring group flex h-full flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-border-strong"
                >
                  <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                    <span className="inline-flex size-5 items-center justify-center rounded-full border border-border-strong tabular-nums text-foreground">{i + 1}</span>
                    {step.title}
                  </span>
                  <span className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-foreground">{link.label}</span>
                  <span className="mt-1 flex-1 text-[13px] leading-5 text-muted-foreground">{step.detail}</span>
                  <span className="mt-4 text-xs font-medium text-foreground underline decoration-border-strong underline-offset-4 group-hover:decoration-foreground">
                    {step.target.kind === 'studio' ? 'Open studio' : 'Open module'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
