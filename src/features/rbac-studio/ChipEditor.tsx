import { useId, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { AddResult } from './useRbacStudio';

interface ChipEditorProps {
  label: string;
  items: string[];
  placeholder: string;
  onAdd: (value: string) => AddResult;
  onRemove: (value: string) => void;
}

export function ChipEditor({ label, items, placeholder, onAdd, onRemove }: ChipEditorProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = onAdd(draft);
    if (result.ok) {
      setDraft('');
      setError(null);
    } else setError(result.error);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium">{label}</span>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{items.length}</span>
      </div>
      <ul className="mb-2 flex flex-wrap gap-1.5" aria-label={label}>
        {items.map((item) => (
          <li key={item} className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface-subtle pl-2 pr-0.5 font-mono text-[12px]">
            {item}
            <button
              type="button"
              onClick={() => onRemove(item)}
              disabled={items.length <= 1}
              aria-label={`Remove ${item}`}
              title={items.length <= 1 ? 'At least one is required' : `Remove ${item}`}
              className="focus-ring inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
            >
              <X size={12} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex gap-1.5">
        <label htmlFor={id} className="sr-only">
          Add to {label}
        </label>
        <Input
          id={id}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="font-mono text-[12px]"
        />
        <Button type="submit" variant="outline" size="sm" disabled={!draft.trim()}>
          <Plus size={13} aria-hidden /> Add
        </Button>
      </form>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
