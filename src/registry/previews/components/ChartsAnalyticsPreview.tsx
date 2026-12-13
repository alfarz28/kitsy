import type { PreviewProps } from '../../types';
import { ChartCard } from '@/features/charts/ChartCard';
import { RANGE_LABEL, sampleDataset, type ChartRange, type ChartType } from '@/features/charts/data';
import { formatCompact } from '@/features/charts/scale';
import { bool, str } from '../kit';

const TYPES: ChartType[] = ['area', 'bar', 'line', 'donut'];
const RANGES: ChartRange[] = ['7d', '30d', '12m'];

export function ChartsAnalyticsPreview({ values }: PreviewProps) {
  const rawType = str(values, 'type', 'area');
  const rawRange = str(values, 'range', '30d');
  const type = (TYPES as string[]).includes(rawType) ? (rawType as ChartType) : 'area';
  const range = (RANGES as string[]).includes(rawRange) ? (rawRange as ChartRange) : '30d';
  const totals = sampleDataset(range).series.map((s) => ({ label: s.label, total: s.values.reduce((a, b) => a + b, 0) }));

  return (
    <div className="@container w-full max-w-3xl rounded-xl border border-border bg-surface p-4 @md:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold text-foreground">{type === 'donut' ? 'Visitors by channel' : 'Traffic and conversions'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{RANGE_LABEL[range]}</p>
        </div>
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">Sample data</span>
      </div>
      {type !== 'donut' && (
        <dl className="mb-4 grid grid-cols-3 gap-3 border-b border-border pb-4">
          {totals.map((t) => (
            <div key={t.label}>
              <dt className="text-[11px] text-muted-foreground">{t.label}</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-foreground">{formatCompact(t.total)}</dd>
            </div>
          ))}
        </dl>
      )}
      <ChartCard key={`${type}-${range}`} type={type} range={range} showGrid={bool(values, 'grid')} showLegend={bool(values, 'legend')} height={type === 'donut' ? 220 : 240} />
    </div>
  );
}
