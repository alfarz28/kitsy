import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { arcPath, areaPath, formatCompact, linear, smoothPath, ticks, type Point } from './scale';
import { CHANNELS, sampleBreakdown, sampleDataset, type ChartRange, type ChartType } from './data';

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export interface ChartCardProps {
  type: ChartType;
  range: ChartRange;
  showGrid?: boolean;
  showLegend?: boolean;
  /** Series keys to hide (cartesian charts only). */
  hidden?: string[];
  height?: number;
  title?: string;
  className?: string;
}

/**
 * Theme-aware SVG chart: colors come from --chart-1..5, so it follows light/dark and preview
 * surfaces with no re-render. Hover or use the arrow keys to move the tooltip; a visually
 * hidden table carries the same numbers for screen readers.
 */
export function ChartCard({ type, range, showGrid = true, showLegend = true, hidden = [], height = 240, title, className }: ChartCardProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const [active, setActive] = useState<number | null>(null);
  const tableId = useId();
  const data = useMemo(() => sampleDataset(range), [range]);
  const breakdown = useMemo(() => sampleBreakdown(range), [range]);
  const series = data.series.filter((s) => !hidden.includes(s.key));
  const labels = data.labels;

  useEffect(() => setActive(null), [type, range]);

  const pad = { top: 12, right: 12, bottom: 26, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const yTicks = ticks(max, 4);
  const y = linear([0, yTicks[yTicks.length - 1]], [pad.top + innerH, pad.top]);
  const n = labels.length;
  const band = innerW / n;
  const x = (i: number) => (type === 'bar' ? pad.left + band * i + band / 2 : pad.left + (n === 1 ? innerW / 2 : (innerW / (n - 1)) * i));
  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(innerW / 56)));

  const count = type === 'donut' ? breakdown.values.length : n;
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const d = e.key === 'ArrowRight' ? 1 : -1;
      setActive((a) => (a === null ? (d > 0 ? 0 : count - 1) : (a + d + count) % count));
    } else if (e.key === 'Escape') setActive(null);
  };

  const onPointer = (e: PointerEvent<SVGSVGElement>) => {
    if (type === 'donut') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const i = type === 'bar' ? Math.floor((px - pad.left) / band) : Math.round(((px - pad.left) / innerW) * (n - 1));
    setActive(Math.min(n - 1, Math.max(0, i)));
  };

  const total = breakdown.values.reduce((a, b) => a + b, 0);

  let tooltip: { left: number; top: number; title: string; rows: { label: string; value: number; color: string }[] } | null = null;
  if (active !== null && type !== 'donut' && active < n) {
    tooltip = {
      left: x(active),
      top: pad.top,
      title: labels[active],
      rows: series.map((s) => ({ label: s.label, value: s.values[active], color: COLORS[data.series.indexOf(s)] })),
    };
  }

  return (
    <div className={cn('min-w-0', className)}>
      {title && <p className="mb-2 text-sm font-semibold text-foreground">{title}</p>}
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={`${type} chart, ${range}. Arrow keys move between ${type === 'donut' ? 'segments' : 'points'}.`}
        aria-describedby={tableId}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="focus-ring relative rounded-md"
      >
        {type === 'donut' ? (
          <Donut values={breakdown.values} total={total} active={active} setActive={setActive} height={height} width={width} />
        ) : (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block max-w-full touch-pan-y" onPointerMove={onPointer} onPointerLeave={() => setActive(null)} aria-hidden>
            <defs>
              {series.map((s) => {
                const c = COLORS[data.series.indexOf(s)];
                return (
                  <linearGradient key={s.key} id={`${tableId}-fill-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={c} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={c} stopOpacity={0.02} />
                  </linearGradient>
                );
              })}
            </defs>
            {yTicks.map((t) => (
              <g key={t}>
                {showGrid && <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t === 0 ? undefined : '3 4'} />}
                <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={10.5} fill="var(--muted-fg)" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
                  {formatCompact(t)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % labelEvery === 0 ? (
                <text key={l} x={x(i)} y={height - 8} textAnchor="middle" fontSize={10.5} fill="var(--muted-fg)">
                  {l.replace('Day ', '')}
                </text>
              ) : null,
            )}
            {active !== null && type !== 'bar' && <line x1={x(active)} x2={x(active)} y1={pad.top} y2={pad.top + innerH} stroke="var(--border-strong)" />}
            {active !== null && type === 'bar' && <rect x={pad.left + band * active} y={pad.top} width={band} height={innerH} fill="var(--muted)" opacity={0.7} />}

            {type === 'bar'
              ? series.map((s, si) => {
                  const c = COLORS[data.series.indexOf(s)];
                  const gap = Math.min(6, band * 0.2);
                  const bw = Math.max(2, (band - gap * 2) / series.length);
                  return s.values.map((v, i) => (
                    <rect
                      key={`${s.key}-${i}`}
                      x={pad.left + band * i + gap + bw * si}
                      y={y(v)}
                      width={Math.max(1, bw - 1)}
                      height={Math.max(0, pad.top + innerH - y(v))}
                      rx={Math.min(3, bw / 3)}
                      fill={c}
                      className="motion-safe:transition-[y,height] motion-safe:duration-300"
                    />
                  ));
                })
              : series.map((s) => {
                  const c = COLORS[data.series.indexOf(s)];
                  const pts: Point[] = s.values.map((v, i) => [x(i), y(v)]);
                  return (
                    <g key={s.key}>
                      {type === 'area' && <path d={areaPath(pts, pad.top + innerH)} fill={`url(#${tableId}-fill-${s.key})`} />}
                      <path d={smoothPath(pts)} fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                      {active !== null && <circle cx={pts[active][0]} cy={pts[active][1]} r={4} fill="var(--bg)" stroke={c} strokeWidth={2} />}
                    </g>
                  );
                })}
          </svg>
        )}

        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 min-w-[140px] rounded-md border border-border bg-background px-2.5 py-2 text-xs shadow-md"
            style={{ left: Math.min(Math.max(tooltip.left, 80), width - 80), top: tooltip.top, transform: 'translateX(-50%)' }}
          >
            <p className="mb-1 font-medium text-foreground">{tooltip.title}</p>
            {tooltip.rows.map((r) => (
              <p key={r.label} className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-sm" style={{ background: r.color }} aria-hidden />
                <span className="flex-1">{r.label}</span>
                <span className="font-mono tabular-nums text-foreground">{r.value.toLocaleString('en-US')}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      {showLegend && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {(type === 'donut' ? CHANNELS.map((label, i) => ({ label, color: COLORS[i] })) : series.map((s) => ({ label: s.label, color: COLORS[data.series.indexOf(s)] }))).map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ background: item.color }} aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      <table id={tableId} className="sr-only">
        <caption>Sample data, {range}</caption>
        {type === 'donut' ? (
          <tbody>
            {CHANNELS.map((c, i) => (
              <tr key={c}>
                <th scope="row">{c}</th>
                <td>{breakdown.values[i]}</td>
              </tr>
            ))}
          </tbody>
        ) : (
          <>
            <thead>
              <tr>
                <th scope="col">Period</th>
                {series.map((s) => (
                  <th key={s.key} scope="col">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((l, i) => (
                <tr key={l}>
                  <th scope="row">{l}</th>
                  {series.map((s) => (
                    <td key={s.key}>{s.values[i]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </>
        )}
      </table>
    </div>
  );
}

function Donut({
  values,
  total,
  active,
  setActive,
  width,
  height,
}: {
  values: number[];
  total: number;
  active: number | null;
  setActive: (i: number | null) => void;
  width: number;
  height: number;
}) {
  const size = Math.min(height, width);
  const cx = width / 2;
  const cy = height / 2;
  const outer = size / 2 - 6;
  const inner = outer * 0.62;
  let angle = 0;
  const shown = active !== null ? values[active] : total;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block max-w-full" aria-hidden onPointerLeave={() => setActive(null)}>
      {values.map((v, i) => {
        const start = angle;
        angle += (v / total) * Math.PI * 2;
        const grow = active === i ? 4 : 0;
        return (
          <path
            key={CHANNELS[i]}
            d={arcPath(cx, cy, outer + grow, inner, start + 0.01, angle - 0.01)}
            fill={COLORS[i]}
            opacity={active === null || active === i ? 1 : 0.4}
            onPointerEnter={() => setActive(i)}
            className="motion-safe:transition-opacity"
          />
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize={22} fontWeight={600} fill="var(--fg)">
        {formatCompact(shown)}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={11} fill="var(--muted-fg)">
        {active !== null ? CHANNELS[active] : 'Visitors'}
      </text>
    </svg>
  );
}
