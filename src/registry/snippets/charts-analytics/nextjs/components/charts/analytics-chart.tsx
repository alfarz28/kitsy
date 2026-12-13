'use client';

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { areaPath, cartesianLayout, chartColor, formatCompact, indexAt, smoothPath, type ChartSeries } from '@/lib/chart-utils';
import './chart.css';

export type CartesianType = 'area' | 'bar' | 'line';

interface ChartCardProps {
  title: string;
  labels: string[];
  series: ChartSeries[];
  type?: CartesianType;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function AnalyticsChart({ title, labels, series, type = 'area', height = 240, showGrid = true, showLegend = true }: ChartCardProps) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  const bars = type === 'bar';
  const layout = cartesianLayout(series, labels.length, width, height, bars);
  const { pad, x, y, band, yTicks, baseline } = layout;
  const color = (i: number) => series[i].color ?? chartColor(i);

  const onPointer = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setActive(indexAt(layout, ((e.clientX - rect.left) / rect.width) * width, labels.length, bars));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    setActive((a) => (a === null ? 0 : (a + d + labels.length) % labels.length));
  };

  return (
    <figure className="chart-card">
      <figcaption className="chart-card__title">{title}</figcaption>
      <div ref={ref} className="chart-card__plot" tabIndex={0} role="group" aria-label={`${title}. Arrow keys move between points.`} aria-describedby={`${id}-table`} onKeyDown={onKey} onBlur={() => setActive(null)}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} onPointerMove={onPointer} onPointerLeave={() => setActive(null)} aria-hidden>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`${id}-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={color(i)} stopOpacity={0.28} />
                <stop offset="100%" stopColor={color(i)} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          {yTicks.map((t) => (
            <g key={t}>
              {showGrid && <line className="chart-card__grid" x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} />}
              <text className="chart-card__tick" x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) => (
            <text key={l} className="chart-card__tick" x={x(i)} y={height - 8} textAnchor="middle">
              {l}
            </text>
          ))}
          {series.map((s, si) =>
            bars ? (
              s.values.map((v, i) => {
                const w = (band * 0.7) / series.length;
                return <rect key={`${s.key}-${i}`} x={pad.left + band * i + band * 0.15 + w * si} y={y(v)} width={w - 1} height={baseline - y(v)} rx={2} fill={color(si)} />;
              })
            ) : (
              <g key={s.key}>
                {type === 'area' && <path d={areaPath(s.values.map((v, i) => [x(i), y(v)]), baseline)} fill={`url(#${id}-${s.key})`} />}
                <path d={smoothPath(s.values.map((v, i) => [x(i), y(v)]))} fill="none" stroke={color(si)} strokeWidth={2} />
                {active !== null && <circle cx={x(active)} cy={y(s.values[active])} r={4} fill="var(--chart-surface)" stroke={color(si)} strokeWidth={2} />}
              </g>
            ),
          )}
        </svg>
        {active !== null && (
          <div className="chart-card__tooltip" style={{ left: Math.min(Math.max(x(active), 80), width - 80) }}>
            <strong>{labels[active]}</strong>
            {series.map((s, i) => (
              <span key={s.key}>
                <i style={{ background: color(i) }} /> {s.label} <b>{s.values[active].toLocaleString()}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="chart-card__legend">
          {series.map((s, i) => (
            <li key={s.key}>
              <i style={{ background: color(i) }} /> {s.label}
            </li>
          ))}
        </ul>
      )}
      <table id={`${id}-table`} className="chart-card__sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {series.map((s) => (
              <th key={s.key} scope="col">{s.label}</th>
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
      </table>
    </figure>
  );
}
