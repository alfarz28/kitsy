import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool, str } from '../kit';

interface Row {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Invited' | 'Suspended';
}

const ROWS: Row[] = [
  { id: 'u1', name: 'Ada Park', email: 'ada@example.com', role: 'Owner', status: 'Active' },
  { id: 'u2', name: 'Jun Ito', email: 'jun@example.com', role: 'Admin', status: 'Invited' },
  { id: 'u3', name: 'Rui Costa', email: 'rui@example.com', role: 'Member', status: 'Suspended' },
  { id: 'u4', name: 'Lena Vogel', email: 'lena@example.com', role: 'Member', status: 'Active' },
  { id: 'u5', name: 'Omar Haddad', email: 'omar@example.com', role: 'Admin', status: 'Active' },
  { id: 'u6', name: 'Mei Chen', email: 'mei@example.com', role: 'Viewer', status: 'Invited' },
  { id: 'u7', name: 'Tomás Ruiz', email: 'tomas@example.com', role: 'Member', status: 'Active' },
];

const PILL: Record<Row['status'], string> = { Active: 'bg-success-bg text-success', Invited: 'bg-info-bg text-info', Suspended: 'bg-danger-bg text-danger' };
const COLS: { key: keyof Row; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
];
const PAGE = 5;

export function DataTablePreview({ values }: PreviewProps) {
  const compact = str(values, 'density', 'default') === 'compact';
  const selectable = bool(values, 'selectable');
  const empty = bool(values, 'empty');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: keyof Row; dir: 'asc' | 'desc' } | null>({ key: 'name', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set(['u2']));

  const data = empty ? [] : ROWS;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = q ? data.filter((r) => COLS.some((c) => r[c.key].toLowerCase().includes(q))) : data;
    if (sort) rows = [...rows].sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * (sort.dir === 'asc' ? 1 : -1));
    return rows;
  }, [data, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE, current * PAGE);
  const ids = rows.map((r) => r.id);
  const all = ids.length > 0 && ids.every((id) => selected.has(id));
  const some = ids.some((id) => selected.has(id));
  const pad = compact ? 'px-3 py-1.5' : 'px-4 py-2.5';

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-surface text-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border p-3">
        <label className="relative w-full max-w-[240px]">
          <span className="sr-only">Search members</span>
          <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search members..."
            className="focus-ring h-8 w-full rounded-md border border-border bg-background pl-8 pr-2 text-[13px]"
          />
        </label>
        {selectable && selected.size > 0 && (
          <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            {selected.size} selected
            <button type="button" onClick={() => setSelected(new Set())} className="focus-ring rounded underline underline-offset-4 hover:text-foreground">
              Clear
            </button>
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px]">
          <thead className="bg-surface-subtle text-left text-xs text-muted-foreground">
            <tr>
              {selectable && (
                <th scope="col" className={cn('w-9', pad)}>
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={all}
                    disabled={ids.length === 0}
                    ref={(el) => {
                      if (el) el.indeterminate = some && !all;
                    }}
                    onChange={() => {
                      const next = new Set(selected);
                      ids.forEach((id) => (all ? next.delete(id) : next.add(id)));
                      setSelected(next);
                    }}
                    className="h-3.5 w-3.5 accent-[var(--fg)]"
                  />
                </th>
              )}
              {COLS.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn(pad, 'font-medium')}>
                    <button
                      type="button"
                      onClick={() => setSort(!active ? { key: c.key, dir: 'asc' } : sort.dir === 'asc' ? { key: c.key, dir: 'desc' } : null)}
                      className="focus-ring inline-flex items-center gap-1 rounded hover:text-foreground"
                    >
                      {c.label}
                      {active ? sort.dir === 'asc' ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden /> : <ChevronsUpDown size={12} className="opacity-50" aria-hidden />}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={cn('border-t border-border', selected.has(r.id) && selectable && 'bg-surface-subtle')}>
                {selectable && (
                  <td className={pad}>
                    <input
                      type="checkbox"
                      aria-label={`Select ${r.name}`}
                      checked={selected.has(r.id)}
                      onChange={() => {
                        const next = new Set(selected);
                        if (next.has(r.id)) next.delete(r.id);
                        else next.add(r.id);
                        setSelected(next);
                      }}
                      className="h-3.5 w-3.5 accent-[var(--fg)]"
                    />
                  </td>
                )}
                <td className={cn(pad, 'font-medium')}>{r.name}</td>
                <td className={cn(pad, 'text-muted-foreground')}>{r.email}</td>
                <td className={pad}>{r.role}</td>
                <td className={pad}>
                  <span className={cn('inline-flex rounded-full px-2 text-xs font-medium leading-5', PILL[r.status])}>{r.status}</span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={COLS.length + (selectable ? 1 : 0)} className="px-4 py-12 text-center text-muted-foreground">
                  {empty ? (
                    <>
                      <span className="block font-medium text-foreground">No members yet</span>
                      <span className="mt-1 block text-xs">Invite teammates to see them listed here.</span>
                    </>
                  ) : (
                    <>
                      No members match “{query}”.{' '}
                      <button type="button" onClick={() => setQuery('')} className="focus-ring rounded font-medium text-foreground underline underline-offset-4">
                        Clear search
                      </button>
                    </>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <span className="tabular-nums">{filtered.length === 0 ? '0 rows' : `${(current - 1) * PAGE + 1}-${Math.min(current * PAGE, filtered.length)} of ${filtered.length}`}</span>
        <span className="flex gap-1">
          <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="focus-ring h-7 rounded-md border border-border px-2.5 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
            Previous
          </button>
          <button type="button" disabled={current >= pageCount} onClick={() => setPage(current + 1)} className="focus-ring h-7 rounded-md border border-border px-2.5 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
            Next
          </button>
        </span>
      </div>
    </div>
  );
}
