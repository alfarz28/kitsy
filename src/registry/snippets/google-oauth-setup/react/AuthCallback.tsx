import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleSignInButton } from './GoogleSignInButton';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const MESSAGES: Record<string, string> = {
  access_denied: 'Google sign-in was cancelled.',
  invalid_state: 'The sign-in link expired. Please try again.',
  sign_in_failed: 'We could not sign you in with Google.',
};

type Status = { kind: 'checking' } | { kind: 'error'; message: string };

/** Route: /auth/callback. The backend redirects here only when something went wrong or to confirm the session. */
export function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const error = params.get('error');
  const [status, setStatus] = useState<Status>(
    error ? { kind: 'error', message: MESSAGES[error] ?? MESSAGES.sign_in_failed } : { kind: 'checking' },
  );

  useEffect(() => {
    if (error) return;
    const controller = new AbortController();
    fetch(`${API_URL}/api/auth/me`, { credentials: 'include', signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        navigate('/', { replace: true });
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError') setStatus({ kind: 'error', message: MESSAGES.sign_in_failed });
      });
    return () => controller.abort();
  }, [error, navigate]);

  if (status.kind === 'checking') return <p role="status">Finishing sign-in...</p>;
  return (
    <div role="alert">
      <p>{status.message}</p>
      <GoogleSignInButton />
    </div>
  );
}
