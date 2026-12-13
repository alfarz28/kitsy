import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from 'lucide-react';

export interface ColumnDef<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  cell?: (row: T) => ReactNode;
  align?: 'left' | 'right';
}

interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: ColumnDef<T>[];
  pageSize?: number;
  selectable?: boolean;
  density?: 'compact' | 'default';
  onSelectionChange?: (ids: string[]) => void;
  emptyMessage?: string;
}

type Sort = { key: string; dir: 'asc' | 'desc' } | null;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function DataTable<T extends { id: string }>({
  data,
  columns,
  pageSize = 10,
  selectable = false,
  density = 'default',
  onSelectionChange,
  emptyMessage = 'No rows yet.',
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = q ? data.filter((r) => columns.some((c) => String(r[c.key] ?? '').toLowerCase().includes(q))) : data;
    if (sort) {
      rows = [...rows].sort((a, b) => {
        const av = a[sort.key as keyof T];
        const bv = b[sort.key as keyof T];
        const diff = typeof av === 'number' && typeof bv === 'number' ? av - bv : collator.compare(String(av), String(bv));
        return sort.dir === 'asc' ? diff : -diff;
      });
    }
    return rows;
  }, [data, columns, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);
  const pageIds = rows.map((r) => r.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOnPage = pageIds.some((id) => selected.has(id));

  const updateSelection = (next: Set<string>) => {
    setSelected(next);
    onSelectionChange?.([...next]);
  };

  const cellPad = density === 'compact' ? 'px-3 py-1.5' : 'px-4 py-3';

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 p-3 dark:border-zinc-800">
        <label className="relative w-full max-w-xs">
          <span className="sr-only">Search rows</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search..."
            className="h-8 w-full rounded-md border border-zinc-200 bg-transparent pl-8 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800"
          />
        </label>
        {selectable && selected.size > 0 && <span className="text-sm text-zinc-500">{selected.size} selected</span>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-900">
            <tr>
              {selectable && (
                <th scope="col" className={`w-10 ${cellPad}`}>
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={allOnPage}
                    ref={(el) => {
                      if (el) el.indeterminate = someOnPage && !allOnPage;
                    }}
                    onChange={() => {
                      const next = new Set(selected);
                      pageIds.forEach((id) => (allOnPage ? next.delete(id) : next.add(id)));
                      updateSelection(next);
                    }}
                  />
                </th>
              )}
              {columns.map((col) => {
                const active = sort?.key === col.key;
                const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={col.sortable ? ariaSort : undefined}
                    className={`${cellPad} font-medium ${col.align === 'right' ? 'text-right' : ''}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => setSort(!active ? { key: col.key, dir: 'asc' } : sort.dir === 'asc' ? { key: col.key, dir: 'desc' } : null)}
                        className="inline-flex items-center gap-1 rounded hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:hover:text-zinc-100"
                      >
                        {col.header}
                        {active ? (
                          sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 opacity-50" aria-hidden />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                aria-selected={selectable ? selected.has(row.id) : undefined}
                className="border-t border-zinc-200 aria-selected:bg-zinc-50 dark:border-zinc-800 dark:aria-selected:bg-zinc-900"
              >
                {selectable && (
                  <td className={cellPad}>
                    <input
                      type="checkbox"
                      aria-label={`Select row ${row.id}`}
                      checked={selected.has(row.id)}
                      onChange={() => {
                        const next = new Set(selected);
                        if (next.has(row.id)) next.delete(row.id);
                        else next.add(row.id);
                        updateSelection(next);
                      }}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key} className={`${cellPad} ${col.align === 'right' ? 'text-right tabular-nums' : ''}`}>
                    {col.cell ? col.cell(row) : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-4 py-12 text-center text-sm text-zinc-500">
                  {query ? (
                    <>
                      No results for “{query}”.{' '}
                      <button type="button" onClick={() => setQuery('')} className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100">
                        Clear search
                      </button>
                    </>
                  ) : (
                    emptyMessage
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-200 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800">
        <span>
          {filtered.length === 0 ? '0 rows' : `${(current - 1) * pageSize + 1}-${Math.min(current * pageSize, filtered.length)} of ${filtered.length}`}
        </span>
        <div className="flex gap-1">
          <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="h-8 rounded-md border border-zinc-200 px-3 disabled:opacity-50 dark:border-zinc-800">
            Previous
          </button>
          <button type="button" disabled={current >= pageCount} onClick={() => setPage(current + 1)} className="h-8 rounded-md border border-zinc-200 px-3 disabled:opacity-50 dark:border-zinc-800">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
