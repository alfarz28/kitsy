/**
 * Dependency-free validation with composable rules.
 * Each rule returns an error message or null.
 */
export const rules = {
  required: (msg = 'This field is required.') => (v) => (v == null || String(v).trim() === '' ? msg : null),
  email: (msg = 'Enter a valid email address.') => (v) => (!v || /^\S+@\S+\.\S+$/.test(String(v).trim()) ? null : msg),
  oneOf: (options, msg = 'Choose a valid option.') => (v) => (options.includes(v) ? null : msg),
  intBetween: (min, max) => (v) => {
    const n = Number(v);
    if (!Number.isInteger(n)) return 'Use a whole number.';
    if (n < min) return `At least ${min}.`;
    if (n > max) return `At most ${max}.`;
    return null;
  },
  maxLength: (max) => (v) => (String(v ?? '').length > max ? `Keep it under ${max} characters.` : null),
};

/** @returns {{ ok: boolean, errors: Record<string, string> }} */
export function validate(schema, values) {
  const errors = {};
  for (const [field, fieldRules] of Object.entries(schema)) {
    for (const rule of fieldRules) {
      const message = rule(values[field]);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export const inviteSchema = {
  email: [rules.required(), rules.email()],
  role: [rules.oneOf(['admin', 'member', 'viewer'], 'Choose a role.')],
  seats: [rules.required(), rules.intBetween(1, 50)],
  message: [rules.maxLength(280)],
};

/** Wires a <form> to show errors via aria-invalid and #<field>-error elements. */
export function bindForm(form, schema, onValid) {
  const show = (errors) => {
    for (const field of Object.keys(schema)) {
      const input = form.elements.namedItem(field);
      const el = form.querySelector(`#${field}-error`);
      input?.setAttribute('aria-invalid', String(Boolean(errors[field])));
      if (el) {
        el.textContent = errors[field] ?? '';
        el.hidden = !errors[field];
      }
    }
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const { ok, errors } = validate(schema, values);
    show(errors);
    if (!ok) form.querySelector('[aria-invalid="true"]')?.focus();
    else onValid(values);
  });
}
