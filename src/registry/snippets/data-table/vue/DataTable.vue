<script setup lang="ts" generic="T extends { id: string }">
import { computed, ref, watch } from 'vue';

export interface Column<R> {
  key: keyof R & string;
  header: string;
  sortable?: boolean;
}

const props = withDefaults(defineProps<{ rows: T[]; columns: Column<T>[]; pageSize?: number; selectable?: boolean }>(), {
  pageSize: 10,
  selectable: false,
});
const selected = defineModel<string[]>('selected', { default: () => [] });

const query = ref('');
const sort = ref<{ key: string; dir: 'asc' | 'desc' } | null>(null);
const page = ref(1);
const collator = new Intl.Collator(undefined, { numeric: true });

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  const out = q ? props.rows.filter((r) => props.columns.some((c) => String(r[c.key]).toLowerCase().includes(q))) : [...props.rows];
  if (sort.value) {
    const { key, dir } = sort.value;
    out.sort((a, b) => collator.compare(String(a[key as keyof T]), String(b[key as keyof T])) * (dir === 'asc' ? 1 : -1));
  }
  return out;
});
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / props.pageSize)));
const visible = computed(() => filtered.value.slice((page.value - 1) * props.pageSize, page.value * props.pageSize));
const allOnPage = computed(() => visible.value.length > 0 && visible.value.every((r) => selected.value.includes(r.id)));

watch(query, () => (page.value = 1));

function toggleSort(key: string) {
  const s = sort.value;
  sort.value = s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null;
}
function ariaSort(key: string) {
  return sort.value?.key === key ? (sort.value.dir === 'asc' ? 'ascending' : 'descending') : 'none';
}
function toggleRow(id: string) {
  selected.value = selected.value.includes(id) ? selected.value.filter((x) => x !== id) : [...selected.value, id];
}
function togglePage() {
  const ids = visible.value.map((r) => r.id);
  selected.value = allOnPage.value ? selected.value.filter((id) => !ids.includes(id)) : [...new Set([...selected.value, ...ids])];
}
</script>

<template>
  <div class="rounded-lg border border-zinc-200 dark:border-zinc-800">
    <div class="flex items-center justify-between border-b border-zinc-200 p-3 dark:border-zinc-800">
      <input
        v-model="query"
        type="search"
        aria-label="Search rows"
        placeholder="Search..."
        class="h-8 w-full max-w-xs rounded-md border border-zinc-200 bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800"
      />
      <span v-if="selectable && selected.length" class="text-sm text-zinc-500">{{ selected.length }} selected</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-900">
          <tr>
            <th v-if="selectable" scope="col" class="w-10 px-4 py-2">
              <input type="checkbox" aria-label="Select all rows on this page" :checked="allOnPage" @change="togglePage" />
            </th>
            <th v-for="col in columns" :key="col.key" scope="col" class="px-4 py-2 font-medium" :aria-sort="col.sortable ? ariaSort(col.key) : undefined">
              <button v-if="col.sortable" type="button" class="inline-flex items-center gap-1 rounded hover:text-zinc-900" @click="toggleSort(col.key)">
                {{ col.header }}
                <span aria-hidden="true">{{ sort?.key === col.key ? (sort.dir === 'asc' ? '↑' : '↓') : '↕' }}</span>
              </button>
              <template v-else>{{ col.header }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in visible"
            :key="row.id"
            class="border-t border-zinc-200 dark:border-zinc-800"
            :aria-selected="selectable ? selected.includes(row.id) : undefined"
          >
            <td v-if="selectable" class="px-4 py-3">
              <input type="checkbox" :aria-label="`Select row ${row.id}`" :checked="selected.includes(row.id)" @change="toggleRow(row.id)" />
            </td>
            <td v-for="col in columns" :key="col.key" class="px-4 py-3">
              <slot :name="`cell-${col.key}`" :row="row">{{ row[col.key] }}</slot>
            </td>
          </tr>
          <tr v-if="visible.length === 0">
            <td :colspan="columns.length + (selectable ? 1 : 0)" class="px-4 py-12 text-center text-zinc-500">
              <template v-if="query">
                No results for “{{ query }}”.
                <button type="button" class="font-medium underline underline-offset-4" @click="query = ''">Clear search</button>
              </template>
              <template v-else>No rows yet.</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="flex items-center justify-between border-t border-zinc-200 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800">
      <span>Page {{ page }} of {{ pageCount }}</span>
      <span class="flex gap-1">
        <button type="button" class="h-8 rounded-md border border-zinc-200 px-3 disabled:opacity-50 dark:border-zinc-800" :disabled="page <= 1" @click="page--">Previous</button>
        <button type="button" class="h-8 rounded-md border border-zinc-200 px-3 disabled:opacity-50 dark:border-zinc-800" :disabled="page >= pageCount" @click="page++">Next</button>
      </span>
    </div>
  </div>
</template>
