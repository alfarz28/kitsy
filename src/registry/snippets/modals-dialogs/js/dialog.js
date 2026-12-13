// Opens native <dialog> elements from [data-dialog-open] triggers, closes on backdrop click,
// and returns focus to the trigger. confirmDialog() exposes the result as a Promise.

const lastTrigger = new WeakMap();

export function openDialog(dialog, trigger = document.activeElement) {
  lastTrigger.set(dialog, trigger);
  dialog.returnValue = '';
  dialog.showModal();
}

function wire(dialog) {
  if (dialog.dataset.wired) return;
  dialog.dataset.wired = 'true';
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close('cancel');
  });
  dialog.addEventListener('close', () => {
    lastTrigger.get(dialog)?.focus?.();
  });
}

/**
 * const ok = await confirmDialog(document.getElementById('delete-dialog'));
 * Resolves true only when the button with value="confirm" closed the dialog.
 */
export function confirmDialog(dialog) {
  wire(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
    openDialog(dialog);
  });
}

document.addEventListener('click', async (event) => {
  const trigger = event.target.closest('[data-dialog-open]');
  if (!trigger) return;
  const dialog = document.getElementById(trigger.dataset.dialogOpen);
  if (!(dialog instanceof HTMLDialogElement)) return;
  const confirmed = await confirmDialog(dialog);
  trigger.dispatchEvent(new CustomEvent('dialog:result', { detail: { confirmed }, bubbles: true }));
});

// Example: react to the result
document.addEventListener('dialog:result', (event) => {
  if (event.detail.confirmed) console.info('Confirmed from', event.target);
});
