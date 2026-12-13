import { cn } from '@/lib/cn';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  showLabel?: boolean;
  id?: string;
  className?: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, showLabel = true, id, className, disabled }: SwitchProps) {
  return (
    <label className={cn('inline-flex items-center gap-2 text-xs font-medium text-muted-foreground', disabled ? 'opacity-50' : 'cursor-pointer', className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={showLabel ? undefined : label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'focus-ring relative inline-flex h-[18px] w-8 shrink-0 items-center rounded-full border transition-colors',
          checked ? 'border-primary bg-primary' : 'border-border-strong bg-muted',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'inline-block h-3 w-3 rounded-full transition-transform',
            checked ? 'translate-x-[15px] bg-primary-foreground' : 'translate-x-[2px] bg-muted-foreground',
          )}
        />
      </button>
      {showLabel && <span className="select-none">{label}</span>}
    </label>
  );
}
