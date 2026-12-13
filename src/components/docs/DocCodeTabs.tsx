import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { CodeBlock } from '@/components/module/CodeBlock';
import { CopyButton } from '@/components/ui/CopyButton';
import type { CodeLanguage } from '@/registry/types';
import { cn } from '@/lib/cn';

interface Tab {
  label: string;
  language: CodeLanguage;
  code: string;
}

export function DocCodeTabs({ tabs }: { tabs: Tab[] }) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[index] ?? tabs[0];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + tabs.length) % tabs.length;
    setIndex(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-code-bg">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-subtle pl-1.5 pr-2">
        {tabs.length > 1 ? (
          <div role="tablist" aria-label="Code examples" className="scrollbar-thin flex min-w-0 gap-0.5 overflow-x-auto py-1.5">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={i === index}
                aria-controls={`${id}-panel`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => setIndex(i)}
                onKeyDown={onKey}
                className={cn(
                  'focus-ring shrink-0 rounded-md px-2.5 py-1 text-[12.5px] transition-colors',
                  i === index ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="truncate px-2 py-2 font-mono text-[12px] text-muted-foreground">{tab.label}</span>
        )}
        <CopyButton text={tab.code} iconOnly label={`Copy ${tab.label}`} />
      </div>
      <div id={`${id}-panel`} role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `${id}-tab-${index}` : undefined}>
        <CodeBlock code={tab.code} language={tab.language} lineNumbers={false} maxHeight="420px" />
      </div>
    </div>
  );
}
