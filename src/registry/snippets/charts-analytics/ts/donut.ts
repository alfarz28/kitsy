import { arcPath, chartColor } from './chart-utils';

export interface Slice {
  label: string;
  value: number;
}

/** Builds donut segments as SVG path strings, ready to render in any framework or as a string. */
export function donutSegments(slices: Slice[], size = 200, thickness = 0.38) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const outer = size / 2 - 2;
  const inner = outer * (1 - thickness);
  let angle = 0;
  return slices.map((s, i) => {
    const start = angle;
    angle += (s.value / total) * Math.PI * 2;
    return {
      ...s,
      share: s.value / total,
      color: chartColor(i),
      d: arcPath(size / 2, size / 2, outer, inner, start + 0.01, angle - 0.01),
    };
  });
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

/** Static SVG markup, e.g. for emails, server rendering or a quick vanilla page. */
export function donutSvg(slices: Slice[], size = 200): string {
  const segs = donutSegments(slices, size);
  const label = segs.map((s) => `${escape(s.label)} ${Math.round(s.share * 100)}%`).join(', ');
  const paths = segs.map((s) => `<path d="${s.d}" fill="${s.color}"><title>${escape(s.label)}: ${s.value}</title></path>`).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${label}">${paths}</svg>`;
}
