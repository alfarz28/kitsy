import type { CodeFile } from '@/registry/types';
import type { ExportTab } from '@/components/module/ExportPanel';
import { ELEVATION_TOKENS, RADIUS_TOKENS, SIZE_TOKENS, VARIANT_TOKENS, type ButtonConfig } from './button-types';

const BASE_TW =
  'inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-300 dark:focus-visible:ring-offset-zinc-950 disabled:pointer-events-none disabled:opacity-50';

const PLUS_SVG = (size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
const ARROW_SVG = (size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const SPINNER_SVG = (size: number, cls: string) =>
  `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;

export function tailwindClasses(c: ButtonConfig): string {
  const size = SIZE_TOKENS[c.size];
  return [BASE_TW, VARIANT_TOKENS[c.variant].tw, c.icon === 'icon-only' ? size.twIcon : size.tw, RADIUS_TOKENS[c.radius].tw, ELEVATION_TOKENS[c.elevation].tw]
    .filter(Boolean)
    .join(' ');
}

function iconFor(c: ButtonConfig): 'plus' | 'arrow' | null {
  if (c.icon === 'none') return null;
  return c.icon === 'trailing' ? 'arrow' : 'plus';
}

const label = (c: ButtonConfig) => c.label.trim() || 'Button';
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escapeJs = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/** Inner markup for static HTML-ish targets (HTML, Tailwind, Vue, Angular templates). */
function innerHtml(c: ButtonConfig, spinnerClass: string, indent: string): string {
  const size = SIZE_TOKENS[c.size].icon;
  const text = escapeHtml(label(c));
  const parts: string[] = [];
  const icon = iconFor(c);
  if (c.state === 'loading') parts.push(SPINNER_SVG(size, spinnerClass));
  else if (icon === 'plus' && c.icon !== 'trailing') parts.push(PLUS_SVG(size));
  if (c.icon === 'icon-only') {
    if (c.state === 'loading') parts.push(`<span class="sr-only">${text}</span>`);
  } else {
    parts.push(`<span>${text}</span>`);
    if (icon === 'arrow' && c.state !== 'loading') parts.push(ARROW_SVG(size));
  }
  return parts.map((p) => indent + p).join('\n');
}

function stateAttrs(c: ButtonConfig): string[] {
  const attrs: string[] = [];
  if (c.icon === 'icon-only') attrs.push(`aria-label="${escapeHtml(label(c))}"`);
  if (c.state === 'disabled' || c.state === 'loading') attrs.push('disabled');
  if (c.state === 'loading') attrs.push('aria-busy="true"');
  return attrs;
}

function htmlCss(c: ButtonConfig): CodeFile[] {
  const v = VARIANT_TOKENS[c.variant];
  const s = SIZE_TOKENS[c.size];
  const r = RADIUS_TOKENS[c.radius].css;
  const e = ELEVATION_TOKENS[c.elevation].css;
  const iconOnly = c.icon === 'icon-only';
  const cls = `btn btn-${c.variant}`;
  const attrs = stateAttrs(c);
  const html = `<button type="button" class="${cls}"${attrs.length ? ' ' + attrs.join(' ') : ''}>
${innerHtml(c, 'btn-spinner', '  ')}
</button>
`;
  const css = `.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${s.gap}px;
  height: ${s.height}px;
  ${iconOnly ? `width: ${s.height}px;\n  padding: 0;` : `padding: 0 ${s.padX}px;`}
  border: 1px solid transparent;
  border-radius: ${r};
  font: 500 ${s.font}px/1 Inter, ui-sans-serif, system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: ${e};
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.btn:focus-visible {
  outline: 2px solid #18181b;
  outline-offset: 2px;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.btn-${c.variant} {
  background: ${v.light.bg};
  color: ${v.light.fg};
  border-color: ${v.light.border};
}
.btn-${c.variant}:hover:not(:disabled) { background: ${v.light.hoverBg}; }
.btn-${c.variant}:active:not(:disabled) { background: ${v.light.activeBg}; }

.dark .btn:focus-visible { outline-color: #d4d4d8; }
.dark .btn-${c.variant} {
  background: ${v.dark.bg};
  color: ${v.dark.fg};
  border-color: ${v.dark.border};
}
.dark .btn-${c.variant}:hover:not(:disabled) { background: ${v.dark.hoverBg}; }
.dark .btn-${c.variant}:active:not(:disabled) { background: ${v.dark.activeBg}; }

.btn-spinner { animation: btn-spin 0.8s linear infinite; }
@keyframes btn-spin { to { transform: rotate(360deg); } }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
  .btn-spinner { animation-duration: 2s; }
}
`;
  return [
    { filename: 'button.html', language: 'html', code: html },
    { filename: 'button.css', language: 'css', code: css },
  ];
}

function tailwind(c: ButtonConfig): CodeFile[] {
  const attrs = ['type="button"', `class="${tailwindClasses(c)}"`, ...stateAttrs(c)];
  const html = `<button
${attrs.map((a) => `  ${a}`).join('\n')}
>
${innerHtml(c, 'animate-spin', '  ')}
</button>
`;
  return [{ filename: 'button.html', language: 'html', code: html }];
}

function reactComponent(c: ButtonConfig, next: boolean): CodeFile[] {
  const icon = iconFor(c);
  const lucide = ['LoaderCircle', icon === 'plus' ? 'Plus' : null, icon === 'arrow' ? 'ArrowRight' : null].filter(Boolean);
  const iconSize = SIZE_TOKENS[c.size].icon;
  const iconOnly = c.icon === 'icon-only';
  const text = escapeJs(label(c));

  const body = `${next ? "'use client';\n\n" : ''}import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { ${lucide.join(', ')} } from 'lucide-react';

const classes =
  '${tailwindClasses(c)}';

export interface ${next ? 'SubmitButton' : 'ActionButton'}Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export const ${next ? 'SubmitButton' : 'ActionButton'} = forwardRef<HTMLButtonElement, ${next ? 'SubmitButton' : 'ActionButton'}Props>(function ${next ? 'SubmitButton' : 'ActionButton'}(
  { loading = ${c.state === 'loading'}, disabled = ${c.state === 'disabled'}, className, children = '${text}', ...props },
  ref,
) {
  ${next ? "const { pending } = useFormStatus();\n  const busy = loading || pending;" : 'const busy = loading;'}
  return (
    <button
      ref={ref}
      type="${next ? 'submit' : 'button'}"
      className={className ? \`\${classes} \${className}\` : classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}${iconOnly ? `\n      aria-label={typeof children === 'string' ? children : '${text}'}` : ''}
      {...props}
    >
      {busy ? <LoaderCircle size={${iconSize}} className="animate-spin" aria-hidden /> : ${icon === 'plus' ? `<Plus size={${iconSize}} aria-hidden />` : 'null'}}
      ${iconOnly ? '{busy && <span className="sr-only">{children}</span>}' : '<span>{children}</span>'}${icon === 'arrow' ? `\n      {!busy && <ArrowRight size={${iconSize}} aria-hidden />}` : ''}
    </button>
  );
});
`;
  const withImport = next ? body.replace("import { forwardRef", "import { useFormStatus } from 'react-dom';\nimport { forwardRef") : body;
  const name = next ? 'submit-button.tsx' : 'action-button.tsx';
  const files: CodeFile[] = [{ filename: next ? `components/${name}` : name, language: 'tsx', code: withImport }];
  if (next) {
    files.push({
      filename: 'app/projects/new/page.tsx',
      language: 'tsx',
      code: `import { SubmitButton } from '@/components/submit-button';
import { createProject } from './actions';

export default function NewProjectPage() {
  return (
    <form action={createProject} className="flex items-end gap-3">
      <label className="grid gap-1.5 text-sm font-medium">
        Project name
        <input name="name" required className="h-9 rounded-md border border-zinc-200 px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950" />
      </label>
      <SubmitButton>${text}</SubmitButton>
    </form>
  );
}
`,
    });
  }
  return files;
}

function vue(c: ButtonConfig): CodeFile[] {
  const icon = iconFor(c);
  const size = SIZE_TOKENS[c.size].icon;
  const iconOnly = c.icon === 'icon-only';
  const text = escapeHtml(label(c));
  const code = `<script setup lang="ts">
const props = withDefaults(defineProps<{ loading?: boolean; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }>(), {
  loading: ${c.state === 'loading'},
  disabled: ${c.state === 'disabled'},
  type: 'button',
});
defineEmits<{ click: [event: MouseEvent] }>();

const classes =
  '${tailwindClasses(c)}';
</script>

<template>
  <button
    :type="props.type"
    :class="classes"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading || undefined"${iconOnly ? `\n    aria-label="${text}"` : ''}
    @click="$emit('click', $event)"
  >
    <svg v-if="props.loading" class="animate-spin" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>${icon === 'plus' ? `
    <svg v-else width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>` : ''}${iconOnly ? '' : `
    <span><slot>${text}</slot></span>`}${icon === 'arrow' ? `
    <svg v-if="!props.loading" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>` : ''}
  </button>
</template>
`;
  return [{ filename: 'ActionButton.vue', language: 'vue', code }];
}

function angular(c: ButtonConfig): CodeFile[] {
  const icon = iconFor(c);
  const size = SIZE_TOKENS[c.size].icon;
  const iconOnly = c.icon === 'icon-only';
  const text = escapeHtml(label(c));
  const code = `import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-action-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button
      [type]="type()"
      class="${tailwindClasses(c)}"
      [disabled]="disabled() || loading()"
      [attr.aria-busy]="loading() || null"${iconOnly ? `\n      [attr.aria-label]="label()"` : ''}
      (click)="pressed.emit($event)"
    >
      @if (loading()) {
        <svg class="animate-spin" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        </svg>
      }${icon === 'plus' ? ` @else {
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      }` : ''}${iconOnly ? '' : `
      <span>{{ label() }}</span>`}${icon === 'arrow' ? `
      @if (!loading()) {
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      }` : ''}
    </button>
  \`,
})
export class ActionButtonComponent {
  readonly label = input('${escapeJs(text)}');
  readonly loading = input(${c.state === 'loading'});
  readonly disabled = input(${c.state === 'disabled'});
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly pressed = output<MouseEvent>();
}
`;
  return [{ filename: 'action-button.component.ts', language: 'ts', code }];
}

export function generateButtonExports(c: ButtonConfig): ExportTab[] {
  return [
    { id: 'html-css', label: 'HTML / CSS', notes: 'No build step. Remove the .dark rules if you only ship one theme.', files: htmlCss(c) },
    { id: 'tailwind', label: 'Tailwind', notes: 'Assumes Tailwind v4 with a class-based dark variant.', files: tailwind(c) },
    { id: 'react', label: 'React', installCmd: 'npm install lucide-react', notes: 'Drop into src/components/ui/action-button.tsx.', files: reactComponent(c, false) },
    { id: 'nextjs', label: 'Next.js', installCmd: 'npm install lucide-react', notes: 'Client component that shows pending state while its parent form\'s Server Action runs.', files: reactComponent(c, true) },
    { id: 'vue', label: 'Vue 3', notes: 'Default slot overrides the label.', files: vue(c) },
    { id: 'angular', label: 'Angular', notes: 'Standalone, signal inputs, @if control flow.', files: angular(c) },
  ];
}

/** Inline style used by the live preview so it matches the HTML/CSS export exactly. */
export function previewStyle(c: ButtonConfig, theme: 'light' | 'dark', interaction: 'rest' | 'hover' | 'active') {
  const v = VARIANT_TOKENS[c.variant][theme];
  const s = SIZE_TOKENS[c.size];
  const iconOnly = c.icon === 'icon-only';
  return {
    height: s.height,
    width: iconOnly ? s.height : undefined,
    padding: iconOnly ? 0 : `0 ${s.padX}px`,
    gap: s.gap,
    fontSize: s.font,
    borderRadius: RADIUS_TOKENS[c.radius].css,
    boxShadow: ELEVATION_TOKENS[c.elevation].css,
    background: interaction === 'active' ? v.activeBg : interaction === 'hover' ? v.hoverBg : v.bg,
    color: v.fg,
    border: `1px solid ${v.border}`,
  } as const;
}
