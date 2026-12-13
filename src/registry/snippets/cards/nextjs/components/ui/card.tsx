import type { HTMLAttributes, ReactNode } from 'react';

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ');

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('rounded-lg border border-zinc-200 bg-white text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50', className)} {...props} />;
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('px-5 py-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('flex items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950/40', className)} {...props} />;
}

interface MetricCardProps {
  label: string;
  value: string;
  /** Percent change versus the previous period, e.g. 8.2 or -3.1 */
  delta: number;
  period?: string;
}

export function MetricCard({ label, value, delta, period = 'vs last month' }: MetricCardProps) {
  const up = delta >= 0;
  return (
    <Card className="p-5">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
        <span
          className={cx(
            'inline-flex items-center rounded px-1.5 py-0.5 font-medium tabular-nums',
            up ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400',
          )}
        >
          <span aria-hidden>{up ? '▲' : '▼'}</span>
          <span className="sr-only">{up ? 'Up' : 'Down'}</span>
          &nbsp;{Math.abs(delta).toFixed(1)}%
        </span>
        {period}
      </p>
    </Card>
  );
}

interface SelectableCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: string;
  description: string;
}

/** A radio input styled as a card; arrow keys move between cards in the same group. */
export function SelectableCard({ name, value, checked, onChange, title, description }: SelectableCardProps) {
  return (
    <label
      className={cx(
        'flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-950 dark:has-[:focus-visible]:ring-zinc-300',
        checked ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900' : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800',
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="mt-0.5 h-4 w-4 accent-zinc-900 focus-visible:outline-none" />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-zinc-500 dark:text-zinc-400">{description}</span>
      </span>
    </label>
  );
}
