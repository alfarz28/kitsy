export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrength {
  score: StrengthLevel;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  /** Unmet requirements, phrased as instructions. */
  missing: string[];
}

/**
 * Lightweight heuristic. For production sign-up, also check the password
 * against a breached-password list server-side (e.g. HIBP k-anonymity API).
 */
export function passwordStrength(password: string): PasswordStrength {
  const checks: [boolean, string][] = [
    [password.length >= 12, 'Use 12 or more characters'],
    [/[a-z]/.test(password) && /[A-Z]/.test(password), 'Mix upper and lower case'],
    [/\d/.test(password), 'Add a number'],
    [/[^A-Za-z0-9]/.test(password), 'Add a symbol'],
  ];
  const missing = checks.filter(([ok]) => !ok).map(([, msg]) => msg);
  if (password.length < 8) return { score: 0, label: 'Too short', missing };
  const score = Math.max(1, checks.length - missing.length) as StrengthLevel;
  const label = (['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const)[score];
  return { score, label, missing };
}
