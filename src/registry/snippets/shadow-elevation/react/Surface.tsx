import type { ElementType, HTMLAttributes } from 'react';
import { elevations, type Elevation } from './elevation';

interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  elevation?: Elevation;
  bordered?: boolean;
}

export function Surface({ as: Tag = 'div', elevation = 'sm', bordered = false, className = '', ...props }: SurfaceProps) {
  return (
    <Tag
      className={[
        'rounded-lg bg-white dark:bg-zinc-900',
        bordered && 'border border-zinc-200 dark:border-zinc-800',
        elevations[elevation],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}
