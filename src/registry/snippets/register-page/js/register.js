/** Password meter + submit handling for register.html. */
const form = document.querySelector('[data-register-form]');
const password = form.elements.namedItem('password');
const meter = form.querySelector('.strength');
const help = document.getElementById('password-help');
const formError = form.querySelector('[data-form-error]');
const submitBtn = form.querySelector('button[type="submit"]');

const LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export function scorePassword(p) {
  const missing = [
    [p.length >= 12, 'Use 12 or more characters'],
    [/[a-z]/.test(p) && /[A-Z]/.test(p), 'Mix upper and lower case'],
    [/\d/.test(p), 'Add a number'],
    [/[^A-Za-z0-9]/.test(p), 'Add a symbol'],
  ].filter(([ok]) => !ok).map(([, msg]) => msg);
  const score = p.length < 8 ? 0 : Math.max(1, 4 - missing.length);
  return { score, label: LABELS[score], hint: missing[0] };
}

password.addEventListener('input', () => {
  const { score, label, hint } = scorePassword(password.value);
  meter.dataset.score = String(score);
  help.textContent = password.value ? `${label}${hint ? `. ${hint}.` : '.'}` : 'At least 8 characters.';
});

function showError(message, field) {
  formError.textContent = message;
  formError.hidden = false;
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.hidden = true;
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

  const data = Object.fromEntries(new FormData(form));
  if (!String(data.name).trim()) return showError('Enter your name.', form.elements.namedItem('name'));
  if (!/^\S+@\S+\.\S+$/.test(String(data.email).trim())) return showError('Enter a valid email address.', form.elements.namedItem('email'));
  if (scorePassword(String(data.password)).score < 2) return showError('Choose a stronger password.', password);

  submitBtn.disabled = true;
  submitBtn.textContent = 'Creating account...';
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) return window.location.assign('/verify-email');
    showError(res.status === 409 ? 'An account with this email already exists.' : 'Could not create the account.', res.status === 409 ? form.elements.namedItem('email') : null);
  } catch {
    showError('Network error. Try again.');
  }
  submitBtn.disabled = false;
  submitBtn.textContent = 'Create account';
});
