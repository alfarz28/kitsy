// DOM toast queue for alerts.html. toast.success('Saved'), toast.error('Failed', 'Details...').

const MAX = 4;

function viewport() {
  let el = document.querySelector('.toast-viewport');
  if (!el) {
    el = document.createElement('ol');
    el.className = 'toast-viewport';
    el.setAttribute('aria-label', 'Notifications');
    document.body.append(el);
  }
  return el;
}

function show(tone, title, description = '', duration = tone === 'error' ? 0 : 5000) {
  const root = viewport();
  const item = document.createElement('li');
  item.className = `toast toast--${tone}`;
  item.setAttribute('role', tone === 'error' ? 'alert' : 'status');

  const dot = document.createElement('span');
  dot.className = 'toast__dot';
  dot.setAttribute('aria-hidden', 'true');

  const content = document.createElement('div');
  content.className = 'toast__content';
  const titleEl = document.createElement('p');
  titleEl.className = 'toast__title';
  titleEl.textContent = title;
  content.append(titleEl);
  if (description) {
    const desc = document.createElement('p');
    desc.className = 'toast__desc';
    desc.textContent = description;
    content.append(desc);
  }

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'toast__close';
  close.setAttribute('aria-label', 'Dismiss notification');
  close.textContent = '✕';

  item.append(dot, content, close);
  root.append(item);
  while (root.children.length > MAX) root.firstElementChild.remove();

  let timer;
  let remaining = duration;
  let startedAt = 0;
  const dismiss = () => {
    clearTimeout(timer);
    item.remove();
  };
  const start = () => {
    if (!remaining) return;
    startedAt = Date.now();
    timer = setTimeout(dismiss, remaining);
  };
  const pause = () => {
    clearTimeout(timer);
    if (startedAt) remaining = Math.max(1000, remaining - (Date.now() - startedAt));
  };

  close.addEventListener('click', dismiss);
  item.addEventListener('mouseenter', pause);
  item.addEventListener('mouseleave', start);
  item.addEventListener('focusin', pause);
  item.addEventListener('focusout', start);
  start();
  return dismiss;
}

export const toast = {
  info: (title, description) => show('info', title, description),
  success: (title, description) => show('success', title, description),
  warning: (title, description) => show('warning', title, description),
  error: (title, description) => show('error', title, description),
};
