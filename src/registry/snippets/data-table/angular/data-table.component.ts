import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';

export interface Column<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
}

type Sort = { key: string; dir: 'asc' | 'desc' } | null;
const collator = new Intl.Collator(undefined, { numeric: true });

/** <app-data-table [rows]="users()" [columns]="columns" selectable [(selected)]="selectedIds" /> */
@Component({
  selector: 'app-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div class="flex items-center justify-between border-b border-zinc-200 p-3 dark:border-zinc-800">
        <input
          type="search"
          aria-label="Search rows"
          placeholder="Search..."
          [value]="query()"
          (input)="search($any($event.target).value)"
          class="h-8 w-full max-w-xs rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800"
        />
        @if (selectable() && selected().length) {
          <span class="text-sm text-zinc-500">{{ selected().length }} selected</span>
        }
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-900">
            <tr>
              @if (selectable()) {
                <th scope="col" class="w-10 px-4 py-2">
                  <input type="checkbox" aria-label="Select all rows on this page" [checked]="allOnPage()" (change)="togglePage()" />
                </th>
              }
              @for (col of columns(); track col.key) {
                <th scope="col" class="px-4 py-2 font-medium" [attr.aria-sort]="col.sortable ? ariaSort(col.key) : null">
                  @if (col.sortable) {
                    <button type="button" class="inline-flex items-center gap-1 hover:text-zinc-900" (click)="toggleSort(col.key)">
                      {{ col.header }} <span aria-hidden="true">{{ sortGlyph(col.key) }}</span>
                    </button>
                  } @else {
                    {{ col.header }}
                  }
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of visible(); track row.id) {
              <tr class="border-t border-zinc-200 dark:border-zinc-800" [attr.aria-selected]="selectable() ? selected().includes(row.id) : null">
                @if (selectable()) {
                  <td class="px-4 py-3">
                    <input type="checkbox" [attr.aria-label]="'Select row ' + row.id" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" />
                  </td>
                }
                @for (col of columns(); track col.key) {
                  <td class="px-4 py-3">{{ row[col.key] }}</td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns().length + (selectable() ? 1 : 0)" class="px-4 py-12 text-center text-zinc-500">
                  @if (query()) {
                    No results for “{{ query() }}”.
                    <button type="button" class="font-medium underline underline-offset-4" (click)="search('')">Clear search</button>
                  } @else {
                    No rows yet.
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-between border-t border-zinc-200 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800">
        <span>Page {{ page() }} of {{ pageCount() }}</span>
        <span class="flex gap-1">
          <button type="button" class="h-8 rounded-md border px-3 disabled:opacity-50" [disabled]="page() <= 1" (click)="page.set(page() - 1)">Previous</button>
          <button type="button" class="h-8 rounded-md border px-3 disabled:opacity-50" [disabled]="page() >= pageCount()" (click)="page.set(page() + 1)">Next</button>
        </span>
      </div>
    </div>
  `,
})
export class DataTableComponent<T extends { id: string }> {
  readonly rows = input.required<T[]>();
  readonly columns = input.required<Column<T>[]>();
  readonly pageSize = input(10);
  readonly selectable = input(false, { transform: (v: boolean | '') => v === '' || v });
  readonly selected = model<string[]>([]);

  protected readonly query = signal('');
  protected readonly sort = signal<Sort>(null);
  protected readonly page = signal(1);

  private readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const rows = q ? this.rows().filter((r) => this.columns().some((c) => String(r[c.key]).toLowerCase().includes(q))) : [...this.rows()];
    const s = this.sort();
    if (s) rows.sort((a, b) => collator.compare(String(a[s.key as keyof T]), String(b[s.key as keyof T])) * (s.dir === 'asc' ? 1 : -1));
    return rows;
  });

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  protected readonly visible = computed(() => this.filtered().slice((this.page() - 1) * this.pageSize(), this.page() * this.pageSize()));
  protected readonly allOnPage = computed(() => this.visible().length > 0 && this.visible().every((r) => this.selected().includes(r.id)));

  protected search(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected toggleSort(key: string): void {
    const s = this.sort();
    this.sort.set(s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null);
  }

  protected ariaSort(key: string): string {
    const s = this.sort();
    return s?.key === key ? (s.dir === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  protected sortGlyph(key: string): string {
    const s = this.sort();
    return s?.key === key ? (s.dir === 'asc' ? '↑' : '↓') : '↕';
  }

  protected toggleRow(id: string): void {
    this.selected.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  protected togglePage(): void {
    const ids = this.visible().map((r) => r.id);
    this.selected.update((sel) => (this.allOnPage() ? sel.filter((id) => !ids.includes(id)) : [...new Set([...sel, ...ids])]));
  }
}
