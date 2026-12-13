/**
 * Behavior for shell.html: persisted collapse on desktop, off-canvas drawer on mobile.
 */
const STORAGE_KEY = 'app-shell:collapsed';

export function initShell(shell = document.querySelector('[data-shell]')) {
  if (!shell) return;
  const openBtn = shell.querySelector('[data-shell-open]');
  const closeBtn = shell.querySelector('[data-shell-close]');
  const collapseBtn = shell.querySelector('[data-shell-collapse]');

  const setCollapsed = (collapsed) => {
    shell.classList.toggle('is-collapsed', collapsed);
    collapseBtn.setAttribute('aria-pressed', String(collapsed));
    collapseBtn.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    collapseBtn.textContent = collapsed ? '»' : '«';
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
  };

  const setOpen = (open) => {
    shell.classList.toggle('is-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    closeBtn.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) shell.querySelector('.sidebar a')?.focus();
    else openBtn.focus();
  };

  setCollapsed(localStorage.getItem(STORAGE_KEY) === '1');
  collapseBtn.addEventListener('click', () => setCollapsed(!shell.classList.contains('is-collapsed')));
  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && shell.classList.contains('is-open')) setOpen(false);
  });
}

initShell();
