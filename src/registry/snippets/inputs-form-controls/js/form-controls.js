// Progressive enhancement for form-controls.html: password reveal, switches, and inline validation.

export function enhancePasswordToggles(root = document) {
  for (const button of root.querySelectorAll('.password__toggle')) {
    const input = document.getElementById(button.getAttribute('aria-controls'));
    if (!input) continue;
    button.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Hide' : 'Show';
      button.setAttribute('aria-pressed', String(show));
    });
  }
}

export function enhanceSwitches(root = document, onChange = () => {}) {
  for (const sw of root.querySelectorAll('[data-switch]')) {
    sw.addEventListener('click', () => {
      const next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      onChange(sw, next);
    });
  }
}

const MESSAGES = {
  valueMissing: 'This field is required.',
  typeMismatch: 'Enter a valid value.',
  tooShort: (el) => `Use at least ${el.minLength} characters.`,
  patternMismatch: 'The format is not valid.',
};

function messageFor(el) {
  for (const [key, msg] of Object.entries(MESSAGES)) {
    if (el.validity[key]) return typeof msg === 'function' ? msg(el) : msg;
  }
  return '';
}

function showError(el, message) {
  const id = `${el.id}-error`;
  let node = document.getElementById(id);
  if (!message) {
    el.removeAttribute('aria-invalid');
    node?.remove();
    return;
  }
  if (!node) {
    node = document.createElement('p');
    node.id = id;
    node.className = 'field__error';
    el.closest('.field')?.append(node);
  }
  node.textContent = message;
  el.setAttribute('aria-invalid', 'true');
  el.setAttribute('aria-describedby', id);
}

/** Validates on blur and submit using the Constraint Validation API, without the browser's bubbles. */
export function enhanceValidation(form) {
  form.noValidate = true;
  const controls = [...form.querySelectorAll('input, select, textarea')].filter((el) => el.id);
  for (const el of controls) {
    el.addEventListener('blur', () => showError(el, messageFor(el)));
    el.addEventListener('input', () => el.getAttribute('aria-invalid') && showError(el, messageFor(el)));
  }
  form.addEventListener('submit', (event) => {
    const invalid = controls.filter((el) => !el.checkValidity());
    invalid.forEach((el) => showError(el, messageFor(el)));
    if (invalid.length) {
      event.preventDefault();
      invalid[0].focus();
    }
  });
}

enhancePasswordToggles();
enhanceSwitches();
document.querySelectorAll('form.form').forEach(enhanceValidation);
