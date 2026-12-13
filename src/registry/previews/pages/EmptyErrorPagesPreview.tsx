import { useEffect, useState } from 'react';
import { FolderPlus } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { PButton, Spinner, str } from '../kit';

const COPY = {
  '404': { title: 'Page not found', description: 'The link may be broken, or the page may have been moved or deleted.' },
  '403': { title: 'You do not have access', description: 'Ask a workspace admin to grant you a role with permission to view this page.' },
  '500': { title: 'Something went wrong', description: 'The error has been logged. Try again, and if it keeps happening contact support.' },
} as const;

type ErrorKey = keyof typeof COPY;

export function EmptyErrorPagesPreview({ values }: PreviewProps) {
  const state = str(values, 'state', 'empty');
  const [projects, setProjects] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    setNote(null);
    setRequested(false);
    setAttempts(0);
  }, [state]);

  if (state === 'empty') {
    return (
      <div className="flex h-full min-h-[440px] w-full flex-col bg-background p-5 text-foreground">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg font-semibold tracking-tight">Projects</h1>
          {projects.length > 0 && (
            <PButton size="sm" variant="ghost" onClick={() => setProjects([])}>Clear (back to empty)</PButton>
          )}
        </div>
        {projects.length === 0 ? (
          <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-strong px-6 py-12 text-center">
            <FolderPlus className="h-6 w-6 text-muted-foreground" aria-hidden />
            <h2 className="mt-4 text-base font-semibold">No projects yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Projects group environments and their access rules. Create one to invite your team.</p>
            <PButton className="mt-6" onClick={() => setProjects(['Untitled project'])}>Create project</PButton>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-border rounded-lg border border-border animate-fade-in">
            {projects.map((p) => (
              <li key={p} className="px-4 py-3 text-sm">{p}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const key = (['404', '403', '500'].includes(state) ? state : '404') as ErrorKey;
  const { title, description } = COPY[key];

  const retry = () => {
    setRetrying(true);
    window.setTimeout(() => {
      setRetrying(false);
      setAttempts((n) => n + 1);
      setNote('Still failing. The request ID below is what support needs.');
    }, 800);
  };

  return (
    <div className="flex h-full min-h-[440px] w-full bg-background text-foreground">
      <main className="mx-auto flex max-w-md flex-col justify-center px-6 py-10">
        <p className="font-mono text-sm text-muted-foreground">{key}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-muted-foreground">{description}</p>
        {key === '500' && (
          <p className="mt-4 text-xs text-muted-foreground">
            Request ID: <code className="rounded bg-muted px-1 py-0.5 font-mono">req_7f3a2c{attempts}</code>
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-2">
          {key === '500' && (
            <PButton onClick={retry} disabled={retrying}>
              {retrying && <Spinner />}
              {retrying ? 'Retrying...' : 'Try again'}
            </PButton>
          )}
          <PButton variant="outline" onClick={() => setNote('Would navigate to /dashboard')}>Go to dashboard</PButton>
          {key === '403' && (
            <PButton variant="ghost" disabled={requested} onClick={() => { setRequested(true); setNote('Access request sent to workspace admins.'); }}>
              {requested ? 'Request sent' : 'Request access'}
            </PButton>
          )}
        </div>
        <p aria-live="polite" className="mt-4 min-h-4 font-mono text-xs text-muted-foreground">{note}</p>
      </main>
    </div>
  );
}
