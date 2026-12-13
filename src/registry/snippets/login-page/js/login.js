/**
 * Client-side validation and fetch submit for login.html.
 * Expects POST /api/auth/login -> 200 on success, 401 on bad credentials.
 */
const form = document.querySelector('[data-login-form]');
const formError = form.querySelector('[data-form-error]');
const submitBtn = form.querySelector('button[type="submit"]');

const rules = {
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
  password: (v) => (v.length > 0 ? '' : 'Enter your password.'),
};

function setFieldError(name, message) {
  const input = form.elements.namedItem(name);
  const el = document.getElementById(`${name}-error`);
  input.setAttribute('aria-invalid', String(Boolean(message)));
  el.textContent = message;
  el.hidden = !message;
}

function validate() {
  let firstInvalid = null;
  for (const [name, rule] of Object.entries(rules)) {
    const message = rule(form.elements.namedItem(name).value);
    setFieldError(name, message);
    if (message && !firstInvalid) firstInvalid = form.elements.namedItem(name);
  }
  firstInvalid?.focus();
  return !firstInvalid;
}

for (const name of Object.keys(rules)) {
  form.elements.namedItem(name).addEventListener('blur', (e) => setFieldError(name, rules[name](e.target.value)));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.hidden = true;
  if (!validate()) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Signing in...';
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (res.ok) {
      window.location.assign('/dashboard');
      return;
    }
    formError.textContent = res.status === 401 ? 'Email or password is incorrect.' : 'Something went wrong. Try again.';
  } catch {
    formError.textContent = 'Network error. Check your connection and try again.';
  }
  formError.hidden = false;
  submitBtn.disabled = false;
  submitBtn.textContent = 'Sign in';
});
