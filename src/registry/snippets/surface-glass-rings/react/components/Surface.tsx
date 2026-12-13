import type { HTMLAttributes } from 'react';

const presets = {
  solid: 'bg-surface border border-border',
  subtle: 'bg-surface-subtle border border-border',
  glass: 'bg-glass border border-glass-border backdrop-blur-md backdrop-saturate-150',
} as const;

export type SurfacePreset = keyof typeof presets;

interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  preset?: SurfacePreset;
}

export function Surface({ preset = 'solid', className = '', ...props }: SurfaceProps) {
  return <div className={`rounded-xl ${presets[preset]} ${className}`.trim()} {...props} />;
}
