import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getModule } from '@/registry';
import { ChartCard } from '@/features/charts/ChartCard';
import { RANGE_LABEL, sampleDataset, type ChartRange, type ChartType } from '@/features/charts/data';
import { CodePanel } from '@/components/module/CodePanel';
import { Segmented } from '@/components/ui/Segmented';
import { Switch } from '@/components/ui/Switch';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { usePageTitle } from '@/lib/usePageTitle';
import { cn } from '@/lib/cn';

const CARDS: { type: ChartType; title: string; hint: string }[] = [
  { type: 'area', title: 'Area', hint: 'Trends where volume matters' },
  { type: 'bar', title: 'Bar', hint: 'Comparing discrete periods' },
  { type: 'line', title: 'Line', hint: 'Several series on one scale' },
  { type: 'donut', title: 'Donut', hint: 'Parts of one total' },
];

const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'];

export function ChartsPage() {
  usePageTitle('Charts');
  const module = getModule('charts-analytics')!;
  const [range, setRange] = useState<ChartRange>('30d');
  const [grid, setGrid] = useState(true);
  const [hidden, setHidden] = useState<string[]>([]);
  const series = sampleDataset(range).series;

  const toggleSeries = (key: string) =>
    setHidden((h) => (h.includes(key) ? h.filter((k) => k !== key) : h.length < series.length - 1 ? [...h, key] : h));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Charts</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Four chart types in plain SVG with no chart library. Colors come from <code className="rounded bg-muted px-1 font-mono text-[12px] text-foreground">--chart-1</code> to{' '}
            <code className="rounded bg-muted px-1 font-mono text-[12px] text-foreground">--chart-5</code>, so they follow the theme. Hover a chart, or focus it and use the arrow keys.
          </p>
        </div>
        <Link
          to="/modules/charts-analytics"
          className="focus-ring inline-flex h-9 w-fit items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          View & copy code
        </Link>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-border bg-surface-subtle px-4 py-3">
        <Segmented<ChartRange>
          ariaLabel="Range"
          size="xs"
          value={range}
          onChange={setRange}
          options={(['7d', '30d', '12m'] as const).map((r) => ({ value: r, label: r, title: RANGE_LABEL[r] }))}
        />
        <div role="group" aria-label="Series" className="flex flex-wrap items-center gap-1.5">
          {series.map((s, i) => {
            const on = !hidden.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSeries(s.key)}
                title={on && hidden.length === series.length - 1 ? 'At least one series stays visible' : undefined}
                className={cn(
                  'focus-ring inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors',
                  on ? 'border-border-strong bg-background text-foreground' : 'border-border text-muted-foreground line-through decoration-1',
                )}
              >
                <span className="size-2.5 rounded-sm" style={{ background: SERIES_COLORS[i], opacity: on ? 1 : 0.35 }} aria-hidden />
                {s.label}
              </button>
            );
          })}
        </div>
        <Switch checked={grid} onChange={setGrid} label="Gridlines" />
        <span className="ml-auto rounded border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">Sample data</span>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {CARDS.map((c) => (
          <li key={c.type} className="relative min-w-0 rounded-xl border border-border bg-background p-4 sm:p-5">
            {c.type === 'area' && <FrameCorners />}
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold">{c.title}</h2>
              <span className="text-xs text-muted-foreground">{c.hint}</span>
            </div>
            <ChartCard type={c.type} range={range} showGrid={grid} hidden={hidden} height={230} />
          </li>
        ))}
      </ul>

      <section aria-labelledby="charts-code" className="mt-12">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="charts-code" className="text-lg font-semibold tracking-[-0.015em]">
            Source
          </h2>
          <Link to="/modules/charts-analytics" className="focus-ring rounded text-xs font-medium text-muted-foreground underline decoration-border-strong underline-offset-4 hover:text-foreground">
            Open the module page with the live controls
          </Link>
        </div>
        <CodePanel snippets={module.snippets} idPrefix="charts-code" />
      </section>
    </div>
  );
}
