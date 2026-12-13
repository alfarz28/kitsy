import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { FileCode2, Package, Info } from 'lucide-react';
import type { CodeFile, FrameworkSnippet, StackId } from '@/registry/types';
import { getStack } from '@/registry/stacks';
import { useStackPreference } from '@/context/StackPreferenceContext';
import { CopyButton } from '@/components/ui/CopyButton';
import { Switch } from '@/components/ui/Switch';
import { cn } from '@/lib/cn';
import { CodeBlock } from './CodeBlock';
import { StackIcon } from './StackIcon';

interface CodePanelProps {
  snippets: FrameworkSnippet[];
  /** Optional label override per stack (e.g. Token Studio "Tailwind"). */
  tabLabel?: (snippet: FrameworkSnippet) => string;
  idPrefix?: string;
}

export function joinFiles(files: CodeFile[]): string {
  return files.map((f) => `// ${f.filename}\n${f.code}`).join('\n\n');
}

export function CodePanel({ snippets, tabLabel, idPrefix = 'code' }: CodePanelProps) {
  const { preferredStack } = useStackPreference();
  const stacks = snippets.map((s) => s.stack);
  const pick = (pref: StackId) => (stacks.includes(pref) ? pref : stacks[0]);
  const [stack, setStack] = useState<StackId>(() => pick(preferredStack));
  const [fileIndex, setFileIndex] = useState(0);
  const [lineNumbers, setLineNumbers] = useState(true);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Follow the global preference when it changes (or when the module changes).
  const stackKey = stacks.join(',');
  useEffect(() => {
    setStack(pick(preferredStack));
    setFileIndex(0);
  }, [preferredStack, stackKey]);

  const snippet = useMemo(() => snippets.find((s) => s.stack === stack) ?? snippets[0], [snippets, stack]);
  const file = snippet.files[Math.min(fileIndex, snippet.files.length - 1)];

  const selectStack = (next: StackId) => {
    setStack(next);
    setFileIndex(0);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    let next = index + delta;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = snippets.length - 1;
    else if (!delta) return;
    event.preventDefault();
    next = (next + snippets.length) % snippets.length;
    selectStack(snippets[next].stack);
    tabRefs.current[next]?.focus();
  };

  const label = (s: FrameworkSnippet) => (tabLabel ? tabLabel(s) : getStack(s.stack).label);
  const panelId = `${idPrefix}-panel`;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="scrollbar-thin overflow-x-auto border-b border-border">
        <div role="tablist" aria-label="Framework" className="flex min-w-max items-center gap-1 px-2">
          {snippets.map((s, i) => {
            const active = s.stack === snippet.stack;
            return (
              <button
                key={s.stack}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`${idPrefix}-tab-${s.stack}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => selectStack(s.stack)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  'focus-ring relative flex h-10 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <StackIcon stack={s.stack} size={14} />
                {label(s)}
                {active && <span aria-hidden className="absolute inset-x-2 -bottom-px h-px bg-foreground" />}
              </button>
            );
          })}
        </div>
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`${idPrefix}-tab-${snippet.stack}`}>
        <div className="flex flex-col gap-2 border-b border-border bg-surface-subtle px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5" role="group" aria-label="Files">
            {snippet.files.map((f, i) => (
              <button
                key={f.filename}
                type="button"
                aria-pressed={f === file}
                onClick={() => setFileIndex(i)}
                className={cn(
                  'focus-ring inline-flex h-7 max-w-full items-center gap-1.5 truncate rounded-md border px-2 font-mono text-[11.5px] transition-colors',
                  f === file ? 'border-border-strong bg-background text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <FileCode2 size={12} strokeWidth={1.75} aria-hidden className="shrink-0" />
                <span className="truncate">{f.filename}</span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Switch checked={lineNumbers} onChange={setLineNumbers} label="Line numbers" showLabel={false} />
            {snippet.files.length > 1 && <CopyButton text={() => joinFiles(snippet.files)} label="Copy all files" copiedLabel="Copied all" />}
            <CopyButton text={file.code} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 border-b border-border px-3 py-2 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
          {snippet.installCmd ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <Package size={13} strokeWidth={1.75} aria-hidden className="shrink-0" />
              <code className="truncate rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">{snippet.installCmd}</code>
              <CopyButton text={snippet.installCmd} iconOnly label="Copy install command" className="h-6 border-transparent px-1.5" />
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Package size={13} strokeWidth={1.75} aria-hidden />
              <span className="rounded bg-success-bg px-1.5 py-0.5 font-mono text-[11px] text-success">Zero dependencies</span>
            </span>
          )}
          {snippet.notes && (
            <span className="flex min-w-0 items-start gap-1.5">
              <Info size={13} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
              <span>{snippet.notes}</span>
            </span>
          )}
        </div>

        <CodeBlock key={`${snippet.stack}:${file.filename}`} code={file.code} language={file.language} lineNumbers={lineNumbers} />
      </div>
    </div>
  );
}
