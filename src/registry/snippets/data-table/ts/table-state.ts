// Framework-agnostic table logic: search, sort, paginate and select. Pure functions + a tiny store.

export type SortDirection = 'asc' | 'desc';

export interface Column<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  /** Included in free-text search unless set to false. */
  searchable?: boolean;
}

export interface TableState {
  query: string;
  sort: { key: string; direction: SortDirection } | null;
  page: number;
  pageSize: number;
  selected: ReadonlySet<string>;
}

export interface TableView<T> {
  rows: T[];
  total: number;
  pageCount: number;
  page: number;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return collator.compare(String(a ?? ''), String(b ?? ''));
}

export function computeView<T>(data: readonly T[], columns: readonly Column<T>[], state: TableState): TableView<T> {
  const q = state.query.trim().toLowerCase();
  const searchable = columns.filter((c) => c.searchable !== false);
  let rows = q ? data.filter((row) => searchable.some((c) => String(row[c.key] ?? '').toLowerCase().includes(q))) : [...data];

  if (state.sort) {
    const { key, direction } = state.sort;
    const factor = direction === 'asc' ? 1 : -1;
    rows = rows.sort((a, b) => compare(a[key as keyof T], b[key as keyof T]) * factor);
  }

  const pageCount = Math.max(1, Math.ceil(rows.length / state.pageSize));
  const page = Math.min(state.page, pageCount);
  const start = (page - 1) * state.pageSize;
  return { rows: rows.slice(start, start + state.pageSize), total: rows.length, pageCount, page };
}

/** asc -> desc -> unsorted */
export function nextSort(current: TableState['sort'], key: string): TableState['sort'] {
  if (current?.key !== key) return { key, direction: 'asc' };
  return current.direction === 'asc' ? { key, direction: 'desc' } : null;
}

export function toggleRow(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function togglePage(selected: ReadonlySet<string>, pageIds: string[]): Set<string> {
  const allSelected = pageIds.every((id) => selected.has(id));
  const next = new Set(selected);
  for (const id of pageIds) {
    if (allSelected) next.delete(id);
    else next.add(id);
  }
  return next;
}

type Listener = (state: TableState) => void;

export function createTableStore(initial: Partial<TableState> = {}) {
  let state: TableState = { query: '', sort: null, page: 1, pageSize: 10, selected: new Set(), ...initial };
  const listeners = new Set<Listener>();
  const set = (patch: Partial<TableState>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l(state));
  };
  return {
    getState: () => state,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    search: (query: string) => set({ query, page: 1 }),
    sortBy: (key: string) => set({ sort: nextSort(state.sort, key), page: 1 }),
    goTo: (page: number) => set({ page: Math.max(1, page) }),
    toggleRow: (id: string) => set({ selected: toggleRow(state.selected, id) }),
    togglePage: (ids: string[]) => set({ selected: togglePage(state.selected, ids) }),
    clearSelection: () => set({ selected: new Set() }),
  };
}
