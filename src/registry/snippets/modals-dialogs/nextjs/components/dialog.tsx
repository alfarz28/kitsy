'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}

/**
 * Built on the native <dialog> element: showModal() gives focus trapping, Escape to close,
 * inert background and top-layer stacking without extra libraries.
 */
export function Dialog({ open, onClose, title, description, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        // Clicks on the ::backdrop target the <dialog> element itself.
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
    >
      <div className="p-6">
        <h2 id={titleId} className="text-base font-semibold">{title}</h2>
        {description && <p id={descId} className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">{description}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
      {footer && <div className="flex justify-end gap-2 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">{footer}</div>}
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /** Requires typing this exact text before the destructive action is enabled. */
  confirmPhrase?: string;
  pending?: boolean;
}

export function ConfirmDialog({ open, onCancel, onConfirm, title, description, confirmLabel, confirmPhrase, pending }: ConfirmDialogProps) {
  const inputId = useId();
  const typedRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      footer={
        <>
          <button type="button" onClick={onCancel} autoFocus className="h-9 rounded-md border border-zinc-200 px-4 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800">
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (confirmPhrase && typedRef.current?.value !== confirmPhrase) {
                typedRef.current?.focus();
                typedRef.current?.setAttribute('aria-invalid', 'true');
                return;
              }
              onConfirm();
            }}
            className="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {pending ? 'Working...' : confirmLabel}
          </button>
        </>
      }
    >
      {confirmPhrase && (
        <div className="grid gap-1.5">
          <label htmlFor={inputId} className="text-sm">
            Type <span className="font-mono font-semibold">{confirmPhrase}</span> to confirm
          </label>
          <input ref={typedRef} id={inputId} autoComplete="off" className="h-9 rounded-md border border-zinc-200 px-3 font-mono text-sm aria-[invalid=true]:border-red-500 dark:border-zinc-800 dark:bg-zinc-950" />
        </div>
      )}
    </Dialog>
  );
}
