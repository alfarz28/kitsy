import { useState } from 'react';
import { FileCode2, Info } from 'lucide-react';
import type { CodeFile } from '@/registry/types';
import { isStackId } from '@/registry/stacks';
import { CopyButton } from '@/components/ui/CopyButton';
import { cn } from '@/lib/cn';
import { CodeBlock } from './CodeBlock';
import { StackIcon } from './StackIcon';
import { joinFiles } from './CodePanel';

export interface ExportTab {
  id: string;
  label: string;
  notes?: string;
  installCmd?: string;
  files: CodeFile[];
}

/** Tabbed code export for studios whose targets are not registry stacks (e.g. "Tailwind"). */
export function ExportPanel({ tabs, initial, idPrefix }: { tabs: ExportTab[]; initial?: string; idPrefix: string }) {
  const [active, setActive] = useState(initial ?? tabs[0].id);
  const [fileIndex, setFileIndex] = useState(0);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  const file = tab.files[Math.min(fileIndex, tab.files.length - 1)];

  return (
    <div className="min-w-0 w-full overflow-hidden rounded-lg border border-border bg-background">
      <div className="scrollbar-thin overflow-x-auto border-b border-border">
        <div role="tablist" aria-label="Export format" className="flex min-w-max gap-1 px-2">
          {tabs.map((t, i) => {
            const selected = t.id === tab.id;
            return (
              <button
                key={t.id}
                id={`${idPrefix}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${idPrefix}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActive(t.id);
                  setFileIndex(0);
                }}
                onKeyDown={(e) => {
                  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const next = tabs[(i + d + tabs.length) % tabs.length];
                  setActive(next.id);
                  setFileIndex(0);
                  document.getElementById(`${idPrefix}-tab-${next.id}`)?.focus();
                }}
                className={cn('focus-ring relative flex h-10 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium', selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {isStackId(t.id) && <StackIcon stack={t.id} size={14} />}
                {t.label}
                {selected && <span aria-hidden className="absolute inset-x-2 -bottom-px h-px bg-foreground" />}
              </button>
            );
          })}
        </div>
      </div>
      <div id={`${idPrefix}-panel`} role="tabpanel" aria-labelledby={`${idPrefix}-tab-${tab.id}`}>
        <div className="flex flex-col gap-2 border-b border-border bg-surface-subtle px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Files">
            {tab.files.map((f, i) => (
              <button
                key={f.filename}
                type="button"
                aria-pressed={f === file}
                onClick={() => setFileIndex(i)}
                className={cn(
                  'focus-ring inline-flex h-7 items-center gap-1.5 rounded-md border px-2 font-mono text-[11.5px]',
                  f === file ? 'border-border-strong bg-background text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <FileCode2 size={12} aria-hidden />
                {f.filename}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {tab.files.length > 1 && <CopyButton text={() => joinFiles(tab.files)} label="Copy all files" copiedLabel="Copied all" />}
            <CopyButton text={file.code} />
          </div>
        </div>
        {(tab.notes || tab.installCmd) && (
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1 border-b border-border px-3 py-2 text-xs text-muted-foreground">
            {tab.installCmd && <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">{tab.installCmd}</code>}
            {tab.notes && (
              <span className="flex items-start gap-1.5">
                <Info size={13} aria-hidden className="mt-0.5 shrink-0" />
                {tab.notes}
              </span>
            )}
          </div>
        )}
        <CodeBlock code={file.code} language={file.language} maxHeight="440px" />
      </div>
    </div>
  );
}
