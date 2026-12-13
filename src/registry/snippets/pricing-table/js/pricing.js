/**
 * Billing toggle for pricing.html. Prices live in data attributes so the
 * markup stays the single source of truth; arrow keys move between options.
 */
export function initPricing(root = document.querySelector('[data-pricing]')) {
  if (!root) return;
  const options = [...root.querySelectorAll('[data-billing-option]')];

  const select = (billing, focus = false) => {
    root.dataset.billing = billing;
    for (const opt of options) {
      const active = opt.dataset.billingOption === billing;
      opt.setAttribute('aria-checked', String(active));
      opt.tabIndex = active ? 0 : -1;
      if (active && focus) opt.focus();
    }
    for (const el of root.querySelectorAll(`[data-price-${billing}]`)) {
      el.textContent = el.getAttribute(`data-price-${billing}`);
    }
    history.replaceState(null, '', `?billing=${billing}`);
  };

  root.querySelector('[role="radiogroup"]').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const i = options.findIndex((o) => o.getAttribute('aria-checked') === 'true');
    const next = options[(i + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length];
    select(next.dataset.billingOption, true);
  });
  for (const opt of options) opt.addEventListener('click', () => select(opt.dataset.billingOption));

  const fromUrl = new URLSearchParams(location.search).get('billing');
  select(fromUrl === 'monthly' ? 'monthly' : root.dataset.billing || 'annual');
}

initPricing();
