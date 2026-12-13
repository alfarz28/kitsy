import { useEffect, useRef, useState } from 'react';
import { ensureGsap, prefersReducedMotion } from '@/lib/smooth-scroll';

interface Props {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  labels: string[];
}

// Geometry in viewBox units: 2:1 isometric rhombus slabs stacked bottom to top.
const VIEW_W = 600;
const VIEW_H = 420;
const CX = VIEW_W / 2;
const W = 168; // half width of a slab
const H = W / 2; // half height of the top face
const T = 12; // slab thickness
const GAP = 48;
const BASE_Y = 318;
const LIFT = 18;
const MAKE_ROOM = 12;

const TOP = `M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z`;
const LEFT = `M${-W} 0 L0 ${H} L0 ${H + T} L${-W} ${T} Z`;
const RIGHT = `M0 ${H} L${W} 0 L${W} ${T} L0 ${H + T} Z`;

const DOTS: [number, number][] = [];
for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) DOTS.push([((a - b) / 6) * W, -H + ((a + b) / 6) * H]);

const offsetFor = (i: number, active: number) => (i === active ? -LIFT : i > active ? -MAKE_ROOM : 0);

/**
 * Five translucent slabs; the active one lifts, lights up in the accent color and breathes.
 * Positions are animated with GSAP; React renders the first frame so server output matches.
 */
export function IsometricStack({ count, active, onSelect, labels }: Props) {
  const lifts = useRef<(SVGGElement | null)[]>([]);
  const breaths = useRef<(SVGGElement | null)[]>([]);
  const tiltRef = useRef<SVGGElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [initialActive] = useState(active);

  useEffect(() => {
    const gsap = ensureGsap();
    const reduced = prefersReducedMotion();
    lifts.current.forEach((el, i) => {
      if (!el) return;
      gsap.to(el, { y: offsetFor(i, active), duration: reduced ? 0 : 0.65, ease: 'power3.out', overwrite: true });
    });
    breaths.current.forEach((el) => el && gsap.killTweensOf(el));
    breaths.current.forEach((el, i) => el && i !== active && gsap.to(el, { y: 0, duration: reduced ? 0 : 0.3 }));
    const breath = breaths.current[active];
    if (breath && !reduced) gsap.to(breath, { y: -4, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.6 });
    return () => {
      if (breath) gsap.killTweensOf(breath);
    };
  }, [active]);

  // Subtle pointer parallax on the whole stack.
  useEffect(() => {
    const tilt = tiltRef.current;
    const svg = tilt?.ownerSVGElement;
    if (!tilt || !svg || prefersReducedMotion()) return;
    const gsap = ensureGsap();
    const toX = gsap.quickTo(tilt, 'x', { duration: 0.8, ease: 'power3.out' });
    const toY = gsap.quickTo(tilt, 'y', { duration: 0.8, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      toX(((e.clientX - r.left) / r.width - 0.5) * 12);
      toY(((e.clientY - r.top) / r.height - 0.5) * 8);
    };
    const onLeave = () => {
      toX(0);
      toY(0);
    };
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerleave', onLeave);
    return () => {
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(tilt);
    };
  }, []);

  const topY = BASE_Y - (count - 1) * GAP;

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-full w-full" aria-hidden focusable="false">
      <g ref={tiltRef}>
        {/* Corner guides tie the slabs together as one stack. */}
        <g stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 5" opacity="0.7">
          <line x1={CX - W} y1={BASE_Y + T} x2={CX - W} y2={topY - MAKE_ROOM} />
          <line x1={CX + W} y1={BASE_Y + T} x2={CX + W} y2={topY - MAKE_ROOM} />
          <line x1={CX} y1={BASE_Y + H + T} x2={CX} y2={topY + H - MAKE_ROOM} />
        </g>
        {Array.from({ length: count }, (_, i) => {
          const on = i === active;
          const hover = hovered === i && !on;
          return (
            <g key={i} transform={`translate(${CX} ${BASE_Y - i * GAP})`}>
              <g
                ref={(el) => {
                  lifts.current[i] = el;
                }}
                transform={`translate(0 ${offsetFor(i, initialActive)})`}
              >
                <g
                  ref={(el) => {
                    breaths.current[i] = el;
                  }}
                  className="cursor-pointer"
                  onClick={() => onSelect(i)}
                  onPointerEnter={() => setHovered(i)}
                  onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                >
                  <title>{labels[i]}</title>
                  <path d={LEFT} className="transition-[fill,fill-opacity] duration-500" style={{ fill: on ? 'var(--stack-accent)' : 'var(--muted)', fillOpacity: on ? 0.32 : 0.85 }} />
                  <path d={RIGHT} className="transition-[fill,fill-opacity] duration-500" style={{ fill: on ? 'var(--stack-accent)' : 'var(--border)', fillOpacity: on ? 0.22 : 0.85 }} />
                  <path
                    d={TOP}
                    className="transition-[fill,fill-opacity,stroke,filter] duration-500"
                    style={{
                      fill: on ? 'var(--stack-accent)' : 'var(--surface)',
                      fillOpacity: on ? 0.16 : 0.55,
                      stroke: on ? 'var(--stack-accent)' : hover ? 'var(--fg)' : 'var(--border-strong)',
                      strokeWidth: on ? 1.5 : 1,
                      filter: on ? 'drop-shadow(0 0 14px var(--stack-glow))' : 'none',
                    }}
                  />
                  <g className="transition-opacity duration-500" opacity={on ? 1 : hover ? 0.5 : 0.28}>
                    {DOTS.map(([x, y], d) => (
                      <circle key={d} cx={x} cy={y} r={on ? 1.9 : 1.4} style={{ fill: on ? 'var(--stack-accent)' : 'var(--muted-fg)' }} />
                    ))}
                  </g>
                </g>
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

