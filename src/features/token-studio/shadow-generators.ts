import type { CodeFile } from '@/registry/types';
import type { ShadowLayer, ShadowToken } from './shadow-types';

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const round = (n: number) => Math.round(n * 100) / 100;

export function layerToCss(layer: ShadowLayer): string {
  const [r, g, b] = hexToRgb(layer.color);
  return `${layer.inset ? 'inset ' : ''}${layer.x}px ${layer.y}px ${layer.blur}px ${layer.spread}px rgb(${r} ${g} ${b} / ${round(layer.opacity / 100)})`;
}

export function shadowValue(token: ShadowToken): string {
  const active = token.layers.filter((l) => l.enabled);
  return active.length ? active.map(layerToCss).join(', ') : 'none';
}

export function sanitizeTokenName(name: string): string {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!slug) return 'shadow-custom';
  // Tailwind v4 only turns --shadow-* theme variables into utilities, so keep the namespace.
  return slug.startsWith('shadow-') ? slug : `shadow-${slug}`;
}

const pascal = (s: string) => s.split('-').filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const camel = (s: string) => {
  const p = pascal(s);
  return p[0].toLowerCase() + p.slice(1);
};

/** Multi-line value for readability in CSS files. */
function cssValueBlock(token: ShadowToken, indent: string): string {
  const active = token.layers.filter((l) => l.enabled);
  if (!active.length) return 'none';
  if (active.length === 1) return layerToCss(active[0]);
  return '\n' + active.map((l) => `${indent}${layerToCss(l)}`).join(',\n');
}

export interface ShadowExport {
  id: string;
  label: string;
  notes: string;
  files: CodeFile[];
}

export function generateShadowExports(token: ShadowToken): ShadowExport[] {
  const name = sanitizeTokenName(token.name);
  const value = shadowValue(token);
  const arbitrary = `shadow-[${value.replace(/, /g, ',').replace(/ /g, '_')}]`;
  const Comp = pascal(name.startsWith('shadow') ? name.replace(/^shadow-?/, '') || 'custom' : name) + 'Surface';
  const constName = camel(name);

  const css = `:root {
  --${name}: ${cssValueBlock(token, '    ')};
}

.${name} {
  box-shadow: var(--${name});
}
`;

  const tailwindCss = `/* app.css (Tailwind CSS v4) */
@import "tailwindcss";

@theme {
  --${name}: ${cssValueBlock(token, '    ')};
}
`;
  const tailwindUsage = `<!-- Token utility generated from @theme -->
<div class="${name} rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
  Uses the ${name} token
</div>

<!-- One-off arbitrary value, no theme entry needed -->
<div class="${arbitrary} rounded-lg bg-white p-6">
  Inline arbitrary shadow
</div>
`;

  const react = `import type { HTMLAttributes } from 'react';

export const ${constName} = '${value}';

export function ${Comp}({ className, style, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={['rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900', className]
        .filter(Boolean)
        .join(' ')}
      style={{ boxShadow: ${constName}, ...style }}
      {...props}
    />
  );
}
`;

  const vue = `<script setup lang="ts">
const boxShadow = '${value}';
</script>

<template>
  <div
    class="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
    :style="{ boxShadow }"
  >
    <slot />
  </div>
</template>
`;

  const selector = `app-${name.replace(/^shadow-?/, '') || 'custom'}-surface`;
  const angular = `import { ChangeDetectionStrategy, Component } from '@angular/core';

export const ${constName} = '${value}';

@Component({
  selector: '${selector}',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900',
    '[style.box-shadow]': 'boxShadow',
  },
  template: '<ng-content />',
})
export class ${Comp}Component {
  protected readonly boxShadow = ${constName};
}
`;

  return [
    { id: 'css', label: 'CSS', notes: 'Paste into your global stylesheet and apply the class, or reference the variable.', files: [{ filename: `${name}.css`, language: 'css', code: css }] },
    {
      id: 'tailwind',
      label: 'Tailwind',
      notes: 'Tailwind v4 turns --shadow-* theme variables into utilities automatically.',
      files: [
        { filename: 'app.css', language: 'css', code: tailwindCss },
        { filename: 'usage.html', language: 'html', code: tailwindUsage },
      ],
    },
    { id: 'react', label: 'React', notes: `Drop into src/components/ui/${name}.tsx.`, files: [{ filename: `${Comp}.tsx`, language: 'tsx', code: react }] },
    { id: 'vue', label: 'Vue 3', notes: 'Single-file component; pass content through the default slot.', files: [{ filename: `${Comp}.vue`, language: 'vue', code: vue }] },
    { id: 'angular', label: 'Angular', notes: 'Standalone component; content is projected with <ng-content />.', files: [{ filename: `${name}-surface.component.ts`, language: 'ts', code: angular }] },
  ];
}
