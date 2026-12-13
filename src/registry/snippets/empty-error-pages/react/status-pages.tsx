import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

/** For a list or view with no data yet. Always pair it with the action that fills it. */
export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      {icon && <div className="mb-4 text-zinc-400" aria-hidden>{icon}</div>}
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

type ErrorCode = 403 | 404 | 500;

const COPY: Record<ErrorCode, { title: string; description: string }> = {
  403: { title: 'You do not have access', description: 'Ask a workspace admin to grant you a role with permission to view this page.' },
  404: { title: 'Page not found', description: 'The link may be broken, or the page may have been moved or deleted.' },
  500: { title: 'Something went wrong', description: 'The error has been logged. Try again, and if it keeps happening contact support.' },
};

interface ErrorPageProps {
  code: ErrorCode;
  /** Shown for 500s so support can find the log entry. */
  requestId?: string;
  onRetry?: () => void;
}

export function ErrorPage({ code, requestId, onRetry }: ErrorPageProps) {
  const { title, description } = COPY[code];
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center px-6">
      <p className="font-mono text-sm text-zinc-500">{code}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">{description}</p>
      {requestId && (
        <p className="mt-4 text-xs text-zinc-500">
          Request ID: <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">{requestId}</code>
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-2">
        {code === 500 && onRetry && (
          <button type="button" onClick={onRetry} className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">
            Try again
          </button>
        )}
        <a href="/" className="inline-flex h-10 items-center rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800">
          Go to dashboard
        </a>
        {code === 403 && (
          <a href="mailto:admin@example.com?subject=Access%20request" className="inline-flex h-10 items-center rounded-md px-4 text-sm text-zinc-600 hover:text-zinc-900">
            Request access
          </a>
        )}
      </div>
    </main>
  );
}
