import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool, str } from '../kit';

const LIGHT: Record<string, string> = {
  xs: '0 1px 2px 0 rgb(9 9 11 / 0.05)',
  sm: '0 0 0 1px rgb(9 9 11 / 0.06), 0 1px 3px 0 rgb(9 9 11 / 0.08)',
  md: '0 0 0 1px rgb(9 9 11 / 0.06), 0 2px 4px -1px rgb(9 9 11 / 0.06), 0 6px 16px -4px rgb(9 9 11 / 0.12)',
  lg: '0 0 0 1px rgb(9 9 11 / 0.06), 0 4px 8px -2px rgb(9 9 11 / 0.08), 0 16px 32px -8px rgb(9 9 11 / 0.18)',
  xl: '0 0 0 1px rgb(9 9 11 / 0.06), 0 8px 16px -4px rgb(9 9 11 / 0.1), 0 32px 64px -16px rgb(9 9 11 / 0.28)',
};
const DARK: Record<string, string> = {
  xs: '0 0 0 1px rgb(255 255 255 / 0.05)',
  sm: '0 0 0 1px rgb(255 255 255 / 0.08), 0 1px 3px 0 rgb(0 0 0 / 0.5)',
  md: '0 0 0 1px rgb(255 255 255 / 0.08), 0 6px 16px -4px rgb(0 0 0 / 0.6)',
  lg: '0 0 0 1px rgb(255 255 255 / 0.08), 0 16px 32px -8px rgb(0 0 0 / 0.7)',
  xl: '0 0 0 1px rgb(255 255 255 / 0.1), 0 32px 64px -16px rgb(0 0 0 / 0.8)',
};
const USE: Record<string, string> = { xs: 'Inputs', sm: 'Cards', md: 'Dropdowns', lg: 'Popovers', xl: 'Modals' };

export function ShadowElevationPreview({ values, theme }: PreviewProps) {
  const level = str(values, 'level', 'md');
  const hairline = bool(values, 'hairline');
  const flat = str(values, 'contrast', 'subtle') === 'flat';
  const table = theme === 'dark' ? DARK : LIGHT;

  return (
    <div className={cn('w-full rounded-lg p-6 @md:p-10', flat ? 'bg-surface' : 'bg-surface-subtle')}>
      <div className="mx-auto flex max-w-sm flex-col items-center">
        <div className={cn('w-full rounded-lg bg-surface p-5 transition-shadow duration-200', hairline && 'border border-border')} style={{ boxShadow: table[level] }}>
          <p className="font-mono text-[11px] text-muted-foreground">elevation-{level}</p>
          <p className="mt-1.5 text-base font-semibold">{USE[level]}</p>
          <p className="mt-1 text-sm text-muted-foreground">Higher steps belong to layers that sit above the page.</p>
        </div>
        <ol className="mt-8 grid w-full grid-cols-5 gap-2" aria-label="Elevation scale">
          {Object.keys(table).map((k) => (
            <li key={k} className="flex flex-col items-center gap-2">
              <span className={cn('h-10 w-full rounded-md bg-surface', hairline && 'border border-border', k === level && 'outline outline-1 outline-offset-4 outline-foreground/40')} style={{ boxShadow: table[k] }} />
              <span className={cn('font-mono text-[11px]', k === level ? 'text-foreground' : 'text-muted-foreground')}>{k}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
