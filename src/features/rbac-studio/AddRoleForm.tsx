import { useId, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { AddResult } from './useRbacStudio';

export function AddRoleForm({ onAdd }: { onAdd: (value: string) => AddResult }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = onAdd(draft);
    if (res.ok) {
      setDraft('');
      setError(null);
    } else setError(res.error);
  };
  return (
    <form onSubmit={submit} className="mt-2">
      <div className="flex gap-1.5">
        <label htmlFor={id} className="sr-only">
          New role name
        </label>
        <Input
          id={id}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          placeholder="New role, e.g. Billing Manager"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : `${id}-hint`}
        />
        <Button type="submit" variant="outline" disabled={!draft.trim()}>
          <Plus size={13} aria-hidden /> Add role
        </Button>
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs text-danger">{error}</p>
      ) : (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          Names are slugified: <span className="font-mono">Billing Manager</span> becomes <span className="font-mono">billing_manager</span>.
        </p>
      )}
    </form>
  );
}
