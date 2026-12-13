import { readonly, shallowRef } from 'vue';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}

// Module-level state: one queue shared by every component that calls useToast().
const toasts = shallowRef<Toast[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let nextId = 1;

function dismiss(id: number) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

function show(tone: ToastTone, title: string, description?: string, duration = tone === 'error' ? 0 : 5000) {
  const id = nextId++;
  toasts.value = [...toasts.value, { id, tone, title, description }].slice(-4);
  if (duration > 0) timers.set(id, setTimeout(() => dismiss(id), duration));
  return id;
}

/** Stops the auto-dismiss timer while the toast is hovered or focused. */
function hold(id: number) {
  clearTimeout(timers.get(id));
  timers.delete(id);
}

function release(id: number) {
  if (toasts.value.some((t) => t.id === id) && !timers.has(id)) timers.set(id, setTimeout(() => dismiss(id), 3000));
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    dismiss,
    hold,
    release,
    success: (title: string, description?: string) => show('success', title, description),
    error: (title: string, description?: string) => show('error', title, description),
    info: (title: string, description?: string) => show('info', title, description),
    warning: (title: string, description?: string) => show('warning', title, description),
  };
}
