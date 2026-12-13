<script setup lang="ts">
import { ref, watch, onMounted, useId } from 'vue';

const props = defineProps<{ title: string; description?: string }>();
const open = defineModel<boolean>('open', { default: false });
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();
const descId = useId();

function sync(value: boolean) {
  const el = dialog.value;
  if (!el) return;
  if (value && !el.open) el.showModal();
  if (!value && el.open) el.close();
}

onMounted(() => sync(open.value));
watch(open, sync);

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialog.value) open.value = false;
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="props.description ? descId : undefined"
    class="m-auto w-[min(440px,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900"
    @close="open = false"
    @click="onBackdropClick"
  >
    <div class="p-6">
      <h2 :id="titleId" class="text-base font-semibold">{{ title }}</h2>
      <p v-if="description" :id="descId" class="mt-1.5 text-sm text-zinc-500">{{ description }}</p>
      <div v-if="$slots.default" class="mt-4"><slot /></div>
    </div>
    <div v-if="$slots.footer" class="flex justify-end gap-2 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
      <slot name="footer" />
    </div>
  </dialog>
</template>
