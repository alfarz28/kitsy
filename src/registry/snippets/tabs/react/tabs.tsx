import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'underline' | 'pill';
  fullWidth?: boolean;
  label: string;
}

export function Tabs({ items, value, defaultValue, onValueChange, variant = 'underline', fullWidth = false, label }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const active = value ?? internal;
  const baseId = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = items.filter((i) => !i.disabled);

  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  // Automatic activation: arrow keys move focus and select, per the WAI-ARIA tabs pattern.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = enabled.findIndex((i) => i.value === active);
    const map: Record<string, number> = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: enabled.length - 1 };
    if (!(event.key in map)) return;
    event.preventDefault();
    const next = enabled[(map[event.key] + enabled.length) % enabled.length];
    select(next.value);
    refs.current[items.indexOf(next)]?.focus();
  };

  const list =
    variant === 'pill'
      ? 'inline-flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900'
      : 'flex gap-4 border-b border-zinc-200 dark:border-zinc-800';
  const tab = (selected: boolean) =>
    variant === 'pill'
      ? `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${selected ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'}`
      : `-mb-px border-b-2 px-1 pb-2.5 pt-1 text-sm font-medium transition-colors ${selected ? 'border-zinc-950 text-zinc-950 dark:border-zinc-50 dark:text-zinc-50' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'}`;

  return (
    <div>
      <div role="tablist" aria-label={label} className={`${list} ${fullWidth ? 'w-full' : ''}`}>
        {items.map((item, i) => {
          const selected = item.value === active;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={onKeyDown}
              className={`${tab(selected)} ${fullWidth ? 'flex-1' : ''} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-zinc-300`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${baseId}-panel-${item.value}`}
          aria-labelledby={`${baseId}-tab-${item.value}`}
          hidden={item.value !== active}
          tabIndex={0}
          className="pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
