import { arcPath, chartColor } from './chart-utils';

/** @typedef {{ label: string, value: number }} Slice */

/** Builds donut segments as SVG path strings, ready to render in any framework or as a string. */
/** @param {Slice[]} slices */
export function donutSegments(slices, size = 200, thickness = 0.38) {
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

/** @param {string} text */
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

/** Static SVG markup, e.g. for emails, server rendering or a quick vanilla page. */
/** @param {Slice[]} slices */
export function donutSvg(slices, size = 200) {
  const segs = donutSegments(slices, size);
  const label = segs.map((s) => `${escape(s.label)} ${Math.round(s.share * 100)}%`).join(', ');
  const paths = segs.map((s) => `<path d="${s.d}" fill="${s.color}"><title>${escape(s.label)}: ${s.value}</title></path>`).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${label}">${paths}</svg>`;
}
