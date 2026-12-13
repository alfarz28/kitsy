/** @typedef {[number, number]} Point */
/** @typedef {{ key: string, label: string, values: number[], color?: string }} ChartSeries */

/** @param {number} i */
export const chartColor = (i) => `var(--chart-${(i % 5) + 1})`;

/** Rounds up to 1, 2, 2.5 or 5 × 10^n so ticks are readable. */
/** @param {number} max */
export function niceMax(max) {
  if (max <= 0) return 1;
  const base = 10 ** Math.floor(Math.log10(max));
  const f = max / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * base;
}

/** @param {number} max */
export function ticks(max, count = 4) {
  const top = niceMax(max);
  return Array.from({ length: count + 1 }, (_, i) => (top / count) * i);
}

/**
 * @param {[number, number]} domain
 * @param {[number, number]} range
 */
export function linear(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (/** @type {number} */ v) => r0 + (v - d0) * k;
}

/** Monotone cubic path through the points: smooth without overshooting the data. */
/** @param {Point[]} points */
export function smoothPath(points) {
  const n = points.length;
  if (n < 3) return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');
  const dx = points.slice(1).map((p, i) => p[0] - points[i][0]);
  const m = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (dx[i] || 1));
  const t = [m[0], ...m.slice(1).map((s, i) => (m[i] * s <= 0 ? 0 : (m[i] + s) / 2)), m[n - 2]];
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const h = dx[i] / 3;
    d += `C${x0 + h},${y0 + t[i] * h} ${x1 - h},${y1 - t[i + 1] * h} ${x1},${y1}`;
  }
  return d;
}

/**
 * @param {Point[]} points
 * @param {number} baseline
 */
export function areaPath(points, baseline) {
  if (!points.length) return '';
  const last = points[points.length - 1];
  return `${smoothPath(points)}L${last[0]},${baseline}L${points[0][0]},${baseline}Z`;
}

/** Donut segment; angles in radians from 12 o'clock, clockwise. */
/** All numbers: center, radii, start and end angles. */
export function arcPath(cx, cy, outer, inner, start, end) {
  const e = start + Math.min(end - start, Math.PI * 2 - 1e-4);
  const at = (r, a) => `${cx + r * Math.sin(a)},${cy - r * Math.cos(a)}`;
  const large = e - start > Math.PI ? 1 : 0;
  return `M${at(outer, start)}A${outer},${outer} 0 ${large} 1 ${at(outer, e)}L${at(inner, e)}A${inner},${inner} 0 ${large} 0 ${at(inner, start)}Z`;
}

/** Shared geometry for area, line and bar charts. Bars use band centers; lines span edge to edge. */
/**
 * @param {ChartSeries[]} series
 * @param {number} count
 * @param {number} width
 * @param {number} height
 */
export function cartesianLayout(series, count, width, height, bars = false) {
  const pad = { top: 12, right: 12, bottom: 26, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const yTicks = ticks(Math.max(1, ...series.flatMap((s) => s.values)));
  const y = linear([0, yTicks[yTicks.length - 1]], [pad.top + innerH, pad.top]);
  const band = innerW / Math.max(1, count);
  const x = (/** @type {number} */ i) => (bars ? pad.left + band * i + band / 2 : pad.left + (count <= 1 ? innerW / 2 : (innerW / (count - 1)) * i));
  return { width, height, pad, x, y, band, yTicks, baseline: pad.top + innerH };
}

/** Nearest data index for a pointer x position in SVG units. */
/**
 * @param {ReturnType<typeof cartesianLayout>} layout
 * @param {number} px
 * @param {number} count
 */
export function indexAt(layout, px, count, bars = false) {
  const innerW = layout.width - layout.pad.left - layout.pad.right;
  const raw = bars ? Math.floor((px - layout.pad.left) / layout.band) : Math.round(((px - layout.pad.left) / innerW) * (count - 1));
  return Math.min(count - 1, Math.max(0, raw));
}

/** @param {number} n */
export function formatCompact(n) {
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}k`;
  return String(Math.round(n));
}
