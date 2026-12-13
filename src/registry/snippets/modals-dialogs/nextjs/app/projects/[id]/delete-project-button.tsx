'use client';

import { useState, useTransition } from 'react';
import { ConfirmDialog } from '@/components/dialog';
import { deleteProject } from './actions';

export function DeleteProjectButton({ projectId, projectSlug }: { projectId: string; projectSlug: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700">
        Delete project
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <ConfirmDialog
        open={open}
        pending={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deleteProject(projectId);
            if (result?.error) {
              setError(result.error);
              setOpen(false);
            }
          })
        }
        title="Delete this project?"
        description="Deployments, domains and environment variables are removed permanently."
        confirmLabel="Delete project"
        confirmPhrase={projectSlug}
      />
    </>
  );
}
