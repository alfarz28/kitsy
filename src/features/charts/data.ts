export type ChartRange = '7d' | '30d' | '12m';
export type ChartType = 'area' | 'bar' | 'line' | 'donut';

export interface Series {
  key: string;
  label: string;
  values: number[];
}

export interface Dataset {
  labels: string[];
  series: Series[];
}

export const RANGE_LABEL: Record<ChartRange, string> = { '7d': 'Last 7 days', '30d': 'Last 30 days', '12m': 'Last 12 months' };

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Deterministic sample values (no randomness), so renders and tests are stable. */
function wave(n: number, base: number, amp: number, phase: number, trend: number): number[] {
  return Array.from({ length: n }, (_, i) => Math.round(base + amp * Math.sin(i * 0.9 + phase) + amp * 0.45 * Math.sin(i * 2.3 + phase * 2) + trend * i));
}

/** Sample data for the chart demos. Not real traffic: labelled as sample wherever it is shown. */
export function sampleDataset(range: ChartRange): Dataset {
  const n = range === '7d' ? 7 : range === '30d' ? 30 : 12;
  const labels = range === '7d' ? DAYS : range === '30d' ? Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`) : MONTHS;
  const scale = range === '12m' ? 30 : 1;
  return {
    labels,
    series: [
      { key: 'visitors', label: 'Visitors', values: wave(n, 420 * scale, 90 * scale, 0.3, 6 * scale) },
      { key: 'signups', label: 'Sign-ups', values: wave(n, 160 * scale, 50 * scale, 1.7, 3 * scale) },
      { key: 'trials', label: 'Trials', values: wave(n, 70 * scale, 25 * scale, 2.9, 1.5 * scale) },
    ],
  };
}

/** Share of visitors by channel, for the donut. */
export function sampleBreakdown(range: ChartRange): Series {
  const total = sampleDataset(range).series[0].values.reduce((a, b) => a + b, 0);
  const shares = [0.38, 0.24, 0.17, 0.13, 0.08];
  return {
    key: 'channels',
    label: 'Channels',
    values: shares.map((s) => Math.round(total * s)),
  };
}

export const CHANNELS = ['Organic search', 'Direct', 'Referral', 'Social', 'Email'];
