import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'data-table';

const dataTable: ModuleDefinition = {
  slug,
  title: 'Data Table',
  summary: 'Dense table with sorting, search, status pills, row selection, pagination and empty states.',
  description:
    'A developer-dense table with tri-state column sorting (aria-sort included), instant search across columns, page-scoped select-all with an indeterminate checkbox, pagination, and a no-results row that offers to clear the search. The Plain TS tab is the same logic without a framework.',
  category: 'components',
  tags: ['table', 'datagrid', 'sorting', 'pagination', 'selection', 'search'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'density',
      label: 'Density',
      defaultValue: 'default',
      options: [
        { label: 'Compact', value: 'compact' },
        { label: 'Default', value: 'default' },
      ],
    },
    { type: 'boolean', key: 'selectable', label: 'Selectable rows', defaultValue: true },
    { type: 'boolean', key: 'empty', label: 'Empty state', defaultValue: false },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Generic over row type: <DataTable<User> data={users} columns={columns} />.' }),
    snippet(slug, 'nextjs', { notes: 'Server-driven: searchParams carry q, sort, dir and page so every view is a URL.', order: ['app/users/page.tsx', 'app/users/search-input.tsx'] }),
    snippet(slug, 'vue', { notes: 'Generic SFC (Vue 3.3+). Override cells with #cell-<key> slots.' }),
    snippet(slug, 'angular', { notes: 'Signals for query, sort and page; @for with @empty for the empty row.' }),
    snippet(slug, 'html-css', { notes: 'Static markup and styles; :has() highlights checked rows.', order: ['table.html', 'table.css'] }),
    snippet(slug, 'ts', { notes: 'Headless: computeView() + createTableStore() power any renderer or a server endpoint.' }),
  ],
  relatedSlugs: ['badges-status-pills', 'typed-api-client'],
};

export default dataTable;
