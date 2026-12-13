<script setup lang="ts">
import { computed, ref } from 'vue';
import BaseDialog from './BaseDialog.vue';

const props = defineProps<{ resourceName: string }>();
const emit = defineEmits<{ confirm: [] }>();
const open = ref(false);
const typed = ref('');
const matches = computed(() => typed.value === props.resourceName);

function confirm() {
  if (!matches.value) return;
  emit('confirm');
  open.value = false;
  typed.value = '';
}
</script>

<template>
  <button type="button" class="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700" @click="open = true">
    Delete {{ resourceName }}
  </button>
  <BaseDialog v-model:open="open" title="Delete permanently?" description="This removes every deployment and domain. It cannot be undone.">
    <label class="grid gap-1.5 text-sm">
      <span>Type <code class="font-semibold">{{ resourceName }}</code> to confirm</span>
      <input v-model="typed" autocomplete="off" class="h-9 rounded-md border border-zinc-200 px-3 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-950" />
    </label>
    <template #footer>
      <button type="button" autofocus class="h-9 rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800" @click="open = false">Cancel</button>
      <button type="button" :disabled="!matches" class="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white disabled:opacity-50" @click="confirm">Delete</button>
    </template>
  </BaseDialog>
</template>
