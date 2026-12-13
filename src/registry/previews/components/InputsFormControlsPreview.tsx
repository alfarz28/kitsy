import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PField, PInput, str } from '../kit';

export function InputsFormControlsPreview({ values }: PreviewProps) {
  const control = str(values, 'control', 'password');
  const state = str(values, 'state', 'default');
  const id = useId();
  const error = state === 'error';
  const disabled = state === 'disabled';
  const [visible, setVisible] = useState(false);
  const [on, setOn] = useState(true);
  const [text, setText] = useState('');
  const describedBy = error ? `${id}-error` : `${id}-hint`;

  return (
    <div className="w-full max-w-sm">
      {control === 'switch' ? (
        <div className="grid gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={on}
            disabled={disabled}
            onClick={() => setOn((v) => !v)}
            aria-describedby={describedBy}
            className="group focus-ring inline-flex items-center gap-3 rounded-md text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className={cn('relative h-5 w-9 rounded-full transition-colors', on ? 'bg-primary' : 'bg-border-strong', error && !on && 'ring-1 ring-danger')}>
              <span className={cn('absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-transform', on && 'translate-x-4')} />
            </span>
            Deploy on every push
          </button>
          {error ? <p id={`${id}-error`} className="text-xs text-danger">Enable automatic deploys to use preview URLs.</p> : <p id={`${id}-hint`} className="text-xs text-muted-foreground">{on ? 'On: every commit to main ships.' : 'Off: deploys run manually.'}</p>}
        </div>
      ) : (
        <PField
          label={control === 'password' ? 'Password' : control === 'select' ? 'Region' : 'Project name'}
          htmlFor={id}
          error={error ? (control === 'password' ? 'Use at least 8 characters, including a number.' : control === 'select' ? 'Select a region to continue.' : 'Project names can only contain lowercase letters and dashes.') : undefined}
          hint={control === 'password' ? 'At least 8 characters.' : control === 'select' ? 'Pick the region closest to your users.' : 'Shown in URLs and the dashboard.'}
        >
          {control === 'select' ? (
            <select
              id={id}
              disabled={disabled}
              aria-invalid={error || undefined}
              aria-describedby={describedBy}
              defaultValue={error ? '' : 'fra1'}
              className={cn('focus-ring h-9 w-full rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50', error ? 'border-danger' : 'border-border')}
            >
              <option value="" disabled>Choose a region</option>
              <option value="fra1">Frankfurt (fra1)</option>
              <option value="iad1">Washington, D.C. (iad1)</option>
              <option value="sin1">Singapore (sin1)</option>
            </select>
          ) : control === 'password' ? (
            <div className="relative">
              <PInput id={id} type={visible ? 'text' : 'password'} defaultValue={error ? 'short' : 'correct-horse-9'} invalid={error} disabled={disabled} aria-describedby={describedBy} className="pr-10" autoComplete="new-password" />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                disabled={disabled}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                className="focus-ring absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                {visible ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
              </button>
            </div>
          ) : (
            <PInput id={id} value={error ? 'My Project!' : text} onChange={(e) => setText(e.target.value)} placeholder="acme-dashboard" invalid={error} disabled={disabled} aria-describedby={describedBy} readOnly={error} />
          )}
        </PField>
      )}
    </div>
  );
}
