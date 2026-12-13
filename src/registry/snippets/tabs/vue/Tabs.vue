<script setup lang="ts">
import { ref, useId } from 'vue';

interface TabItem {
  value: string;
  label: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<{ items: TabItem[]; label: string; variant?: 'underline' | 'pill'; fullWidth?: boolean }>(), {
  variant: 'underline',
  fullWidth: false,
});
const active = defineModel<string>({ default: '' });
if (!active.value) active.value = props.items[0]?.value ?? '';

const baseId = useId();
const tabRefs = ref<HTMLButtonElement[]>([]);

function onKeydown(event: KeyboardEvent) {
  const enabled = props.items.filter((i) => !i.disabled);
  const current = enabled.findIndex((i) => i.value === active.value);
  const targets: Record<string, number> = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: enabled.length - 1 };
  if (!(event.key in targets)) return;
  event.preventDefault();
  const next = enabled[(targets[event.key] + enabled.length) % enabled.length];
  active.value = next.value;
  tabRefs.value[props.items.indexOf(next)]?.focus();
}
</script>

<template>
  <div>
    <div
      role="tablist"
      :aria-label="label"
      :class="[
        variant === 'pill' ? 'inline-flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900' : 'flex gap-4 border-b border-zinc-200 dark:border-zinc-800',
        { 'w-full': fullWidth },
      ]"
    >
      <button
        v-for="item in items"
        :id="`${baseId}-tab-${item.value}`"
        :key="item.value"
        ref="tabRefs"
        type="button"
        role="tab"
        :aria-selected="item.value === active"
        :aria-controls="`${baseId}-panel-${item.value}`"
        :tabindex="item.value === active ? 0 : -1"
        :disabled="item.disabled"
        :class="[
          { 'flex-1': fullWidth },
          'text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:opacity-50',
          variant === 'pill'
            ? ['rounded-md px-3 py-1.5', item.value === active ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-500 hover:text-zinc-900']
            : ['-mb-px border-b-2 px-1 pb-2.5 pt-1', item.value === active ? 'border-zinc-950 text-zinc-950 dark:border-zinc-50 dark:text-zinc-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'],
        ]"
        @click="active = item.value"
        @keydown="onKeydown"
      >
        {{ item.label }}
      </button>
    </div>
    <div
      v-for="item in items"
      v-show="item.value === active"
      :id="`${baseId}-panel-${item.value}`"
      :key="item.value"
      role="tabpanel"
      :aria-labelledby="`${baseId}-tab-${item.value}`"
      tabindex="0"
      class="pt-4"
    >
      <slot :name="item.value" />
    </div>
  </div>
</template>
