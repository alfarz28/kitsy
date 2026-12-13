'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

type Tone = 'info' | 'success' | 'warning' | 'error';

interface Toast {
  id: number;
  tone: Tone;
  title: string;
  description?: string;
  duration: number;
}

interface ToastApi {
  toast: (t: Omit<Toast, 'id' | 'duration'> & { duration?: number }) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE: Record<Tone, string> = {
  info: 'before:bg-blue-500',
  success: 'before:bg-emerald-500',
  warning: 'before:bg-amber-500',
  error: 'before:bg-red-500',
};

export function ToastProvider({ children, max = 4 }: { children: ReactNode; max?: number }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastApi['toast']>(
    (input) => {
      const id = nextId.current++;
      const duration = input.duration ?? (input.tone === 'error' ? 0 : 5000);
      setToasts((all) => [...all, { ...input, id, duration }].slice(-max));
      return id;
    },
    [max],
  );

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ol aria-label="Notifications" className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </ol>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(toast.duration);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    if (!toast.duration || paused) return;
    startedAt.current = Date.now();
    const id = setTimeout(onDismiss, remaining.current);
    return () => {
      clearTimeout(id);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, toast.duration, onDismiss]);

  return (
    <li
      role={toast.tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto relative flex gap-3 overflow-hidden rounded-lg border border-zinc-200 bg-white p-4 pl-5 text-sm shadow-lg before:absolute before:inset-y-0 before:left-0 before:w-1 motion-safe:animate-[toast-in_180ms_ease-out] dark:border-zinc-800 dark:bg-zinc-900 ${TONE[toast.tone]}`}
    >
      <div className="flex-1">
        <p className="font-medium text-zinc-950 dark:text-zinc-50">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">{toast.description}</p>}
      </div>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="h-6 w-6 shrink-0 rounded text-zinc-400 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:hover:text-zinc-100">
        <X className="mx-auto h-4 w-4" aria-hidden />
      </button>
    </li>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast() must be used inside <ToastProvider>');
  return ctx;
}

/* Add to your CSS once:
@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } } */
