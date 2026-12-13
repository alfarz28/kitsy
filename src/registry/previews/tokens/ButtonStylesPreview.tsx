import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { PButton, Spinner, bool, str, type PSize, type PVariant } from '../kit';

export function ButtonStylesPreview({ values }: PreviewProps) {
  const variant = str(values, 'variant', 'primary') as PVariant;
  const size = str(values, 'size', 'md') as PSize;
  const icon = str(values, 'icon', 'leading');
  const loading = bool(values, 'loading');
  const disabled = bool(values, 'disabled');
  const [count, setCount] = useState(0);
  const iconSize = size === 'lg' ? 18 : size === 'sm' ? 14 : 16;

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <PButton variant={variant} size={size} disabled={disabled || loading} aria-busy={loading || undefined} aria-label={size === 'icon' ? 'Create project' : undefined} onClick={() => setCount((c) => c + 1)}>
          {loading ? <Spinner size={iconSize} /> : (icon === 'leading' || size === 'icon') && <Plus size={iconSize} aria-hidden />}
          {size !== 'icon' && <span>{loading ? 'Creating...' : 'Create project'}</span>}
          {!loading && icon === 'trailing' && size !== 'icon' && <ArrowRight size={iconSize} aria-hidden />}
        </PButton>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {disabled || loading ? 'Disabled while ' + (loading ? 'loading' : 'disabled') : count ? `Pressed ${count}×` : 'Click it, or Tab to see the focus ring'}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-border pt-6">
        {(['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const).map((v) => (
          <PButton key={v} variant={v} size="sm">
            {v[0].toUpperCase() + v.slice(1)}
          </PButton>
        ))}
      </div>
    </div>
  );
}
