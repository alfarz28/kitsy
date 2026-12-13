// WAI-ARIA tabs with automatic activation. Works on any [data-tabs] root from tabs.html.

export function initTabs(root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index, { focus = true } = {}) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
    root.dispatchEvent(new CustomEvent('tabs:change', { detail: { id: tabs[index].id } }));
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, { focus: false }));
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1;
      const target = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target);
    });
  });

  // Deep link: #panel-domains opens that tab on load.
  const fromHash = panels.findIndex((p) => `#${p.id}` === location.hash);
  if (fromHash > -1) select(fromHash, { focus: false });

  return { select };
}

document.querySelectorAll('[data-tabs]').forEach((root) => initTabs(root));
