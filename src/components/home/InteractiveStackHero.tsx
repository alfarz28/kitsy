import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Pause, Play } from 'lucide-react';
import { ensureGsap, prefersReducedMotion } from '@/lib/smooth-scroll';
import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { IsometricStack } from './IsometricStack';
import { STACK_LAYERS } from './stack-layers';
import type { StackCanvas3DProps } from './StackCanvas3D';

const STEP_MS = 4200;

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * Loads the Three.js stack in its own chunk once the browser proves it has WebGL.
 * Until then (and on the server, in tests, or if WebGL fails) the SVG stack is shown.
 */
function useStackCanvas() {
  const [Canvas, setCanvas] = useState<ComponentType<StackCanvas3DProps> | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined' || !supportsWebGL()) return;
    let cancelled = false;
    import('./StackCanvas3D')
      .then((m) => {
        if (!cancelled) setCanvas(() => m.default);
      })
      .catch(() => {
        // Chunk failed to load: keep the SVG stack.
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const fail = useCallback(() => setCanvas(null), []);
  return { Canvas, fail };
}

/** Auto-advancing layer index with a pausable progress value written straight to the DOM. */
function useAutoCycle(count: number) {
  const [active, setActive] = useState(2);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const bar = useRef<HTMLSpanElement | null>(null);

  // Autoplay starts after mount, and never under reduced motion.
  useEffect(() => {
    if (!prefersReducedMotion()) setPlaying(true);
  }, []);

  useEffect(() => {
    elapsed.current = 0;
    if (bar.current) bar.current.style.transform = 'scaleX(0)';
  }, [active]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      if (elapsed.current >= STEP_MS) {
        elapsed.current = 0;
        setActive((i) => (i + 1) % count);
      }
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, elapsed.current / STEP_MS)})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, count]);

  const select = useCallback((i: number) => {
    elapsed.current = 0;
    setActive(i);
  }, []);

  return { active, select, playing, setPlaying, bar };
}

export function InteractiveStackHero() {
  const { active, select, playing, setPlaying, bar } = useAutoCycle(STACK_LAYERS.length);
  const layer = STACK_LAYERS[active];
  const { Canvas, fail } = useStackCanvas();
  const stageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Callouts and the panel header slide in on every layer switch.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const gsap = ensureGsap();
    const targets = [
      ...(stageRef.current?.querySelectorAll('[data-callout]') ?? []),
      ...(headerRef.current ? [headerRef.current] : []),
    ];
    const tween = gsap.fromTo(targets, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.06, overwrite: true });
    return () => {
      tween.kill();
    };
  }, [active]);

  // Steps are listed top to bottom; the stack is drawn bottom to top, so the list is reversed.
  const order = STACK_LAYERS.map((_, i) => STACK_LAYERS.length - 1 - i);

  return (
    <div className="rounded-2xl border border-border bg-surface-subtle/60 p-3 sm:p-4 lg:h-[452px]">
      <div className="flex h-full flex-col gap-3 lg:flex-row lg:gap-4">
        {/* Left panel */}
        <div className="flex flex-col justify-between gap-4 p-1 sm:p-2 lg:w-[38%]">
          <div ref={headerRef} aria-live={playing ? "off" : "polite"}>
            <p className="font-mono text-[11px] text-muted-foreground">
              Layer {active + 1} of {STACK_LAYERS.length}
            </p>
            <h2 className="mt-1 text-base font-semibold text-foreground">{layer.title}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-[13px]">{layer.description}</p>
          </div>

          <ol className="grid gap-1" aria-label="Stack layers">
            {order.map((i) => {
              const l = STACK_LAYERS[i];
              const on = i === active;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => select(i)}
                    aria-current={on ? 'step' : undefined}
                    className={cn(
                      'focus-ring relative flex w-full items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-left transition-colors',
                      on ? 'bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-border' : 'hover:bg-background/60',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn('h-3 w-3 shrink-0 rounded-full transition-all duration-300', on ? '' : 'border border-border-strong bg-transparent')}
                      style={
                        on
                          ? {
                              background: 'radial-gradient(circle at 35% 35%, #fff 0%, var(--stack-accent) 55%)',
                              boxShadow: '0 0 0 3px color-mix(in srgb, var(--stack-accent) 22%, transparent), 0 0 10px var(--stack-glow)',
                            }
                          : undefined
                      }
                    />
                    <span className={cn('flex-1 truncate text-[13.5px]', on ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground')}>{l.title}</span>
                    {on && <span className="hidden truncate text-[11.5px] text-muted-foreground sm:block">{l.tag}</span>}
                    {on && (
                      <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full bg-border/70">
                        <span ref={bar} className="block h-full origin-left rounded-full" style={{ transform: 'scaleX(0)', background: 'var(--stack-accent)' }} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="flex items-center justify-between gap-3">
            <Link to={layer.to} className={buttonClasses('outline', 'sm', 'h-9 min-w-0 px-3')}>
              <span className="truncate">Open {layer.ctaLabel}</span>
              <ArrowRight size={14} aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause animation' : 'Play animation'}
              aria-pressed={playing}
              className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted active:bg-border"
            >
              {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden className="translate-x-px" />}
            </button>
          </div>
        </div>

        {/* Right panel: the stage */}
        <div
          ref={stageRef}
          className="relative min-h-[340px] overflow-hidden rounded-xl border border-border bg-background/80 sm:min-h-[380px] lg:min-h-0 lg:w-[62%]"
        >
          {/* Faint dot plane: the ground the stack is built on. */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-60"
            style={{ backgroundImage: 'radial-gradient(var(--border-strong) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)' }}
          />
          <div className="absolute inset-0 px-2 pb-10 pt-14 sm:px-8">
            {Canvas ? (
              <Canvas count={STACK_LAYERS.length} active={active} onSelect={select} onError={fail} />
            ) : (
              <IsometricStack count={STACK_LAYERS.length} active={active} onSelect={select} labels={STACK_LAYERS.map((l) => l.title)} />
            )}
          </div>

          <div data-callout className="absolute left-3 top-3 max-w-[64%] rounded-lg border border-border bg-surface/95 px-3 py-2 shadow-sm sm:left-4 sm:top-4 sm:max-w-[260px]">
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--stack-accent)' }} />
              {layer.title}
            </p>
            <p className="mt-1 truncate font-mono text-[12px] font-medium text-foreground">{layer.file}</p>
            <p className="mt-0.5 text-[11.5px] leading-4 text-muted-foreground">{layer.fileNote}</p>
          </div>

          <div data-callout className="absolute right-3 top-[38%] hidden rounded-lg border border-border bg-surface/95 px-3 py-2 shadow-sm sm:right-4 sm:block">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-foreground">
              <Check size={13} className="text-success" aria-hidden />
              {layer.result}
            </p>
          </div>

          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between sm:inset-x-4" aria-hidden>
            {layer.pills.map((p, i) => (
              <span key={p} data-callout className={cn('flex items-center gap-1.5', i === 1 && 'flex-row-reverse')}>
                <span className="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">{p}</span>
                <span className="h-px w-6 bg-border-strong sm:w-12" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
