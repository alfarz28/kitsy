// Framework-agnostic toast queue: add, auto-dismiss with pause/resume, and subscribe.
// Bind it to any renderer (React useSyncExternalStore, Vue shallowRef, Angular signal, plain DOM).

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
  /** Milliseconds before auto-dismiss. 0 keeps it until closed. */
  duration: number;
}

export type ToastInput = Omit<Toast, 'id' | 'duration'> & { duration?: number };

type Listener = (toasts: readonly Toast[]) => void;

interface Timer {
  handle: ReturnType<typeof setTimeout>;
  startedAt: number;
  remaining: number;
}

export function createToastStore({ max = 4, defaultDuration = 5000 } = {}) {
  let toasts: readonly Toast[] = [];
  let nextId = 1;
  const listeners = new Set<Listener>();
  const timers = new Map<number, Timer>();

  const emit = () => listeners.forEach((l) => l(toasts));

  function schedule(id: number, ms: number) {
    if (ms <= 0) return;
    timers.set(id, { handle: setTimeout(() => dismiss(id), ms), startedAt: Date.now(), remaining: ms });
  }

  function dismiss(id: number) {
    const timer = timers.get(id);
    if (timer) clearTimeout(timer.handle);
    timers.delete(id);
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }

  function add(input: ToastInput): number {
    const toast: Toast = { duration: input.tone === 'error' ? 0 : defaultDuration, ...input, id: nextId++ };
    toasts = [...toasts, toast];
    // Oldest toasts drop off first when the stack is full.
    while (toasts.length > max) dismiss(toasts[0].id);
    schedule(toast.id, toast.duration);
    emit();
    return toast.id;
  }

  /** Pause on hover or focus so people can finish reading (WCAG 2.2.1 Timing Adjustable). */
  function pause(id: number) {
    const timer = timers.get(id);
    if (!timer) return;
    clearTimeout(timer.handle);
    timer.remaining -= Date.now() - timer.startedAt;
  }

  function resume(id: number) {
    const timer = timers.get(id);
    if (!timer) return;
    timers.delete(id);
    schedule(id, Math.max(timer.remaining, 1000));
  }

  return {
    add,
    dismiss,
    pause,
    resume,
    clear: () => [...toasts].forEach((t) => dismiss(t.id)),
    getSnapshot: () => toasts,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    success: (title: string, description?: string) => add({ tone: 'success', title, description }),
    error: (title: string, description?: string) => add({ tone: 'error', title, description }),
    info: (title: string, description?: string) => add({ tone: 'info', title, description }),
    warning: (title: string, description?: string) => add({ tone: 'warning', title, description }),
  };
}

export type ToastStore = ReturnType<typeof createToastStore>;

export const toast = createToastStore();
