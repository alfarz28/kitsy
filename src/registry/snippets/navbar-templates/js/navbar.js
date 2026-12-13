/**
 * Progressive enhancement for navbar.html: mobile disclosure menu.
 * Closes on Escape, on link click and when the viewport grows past md.
 */
export function initNavbar(root = document) {
  const toggle = root.querySelector('[data-nav-toggle]');
  if (!toggle) return () => {};
  const menu = document.getElementById(toggle.getAttribute('aria-controls'));
  const mq = window.matchMedia('(min-width: 768px)');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };

  const onToggle = () => setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  const onKey = (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  };
  const onMenuClick = (e) => {
    if (e.target.closest('a')) setOpen(false);
  };
  const onBreakpoint = (e) => {
    if (e.matches) setOpen(false);
  };

  toggle.addEventListener('click', onToggle);
  document.addEventListener('keydown', onKey);
  menu.addEventListener('click', onMenuClick);
  mq.addEventListener('change', onBreakpoint);

  return () => {
    toggle.removeEventListener('click', onToggle);
    document.removeEventListener('keydown', onKey);
    menu.removeEventListener('click', onMenuClick);
    mq.removeEventListener('change', onBreakpoint);
  };
}

initNavbar();
