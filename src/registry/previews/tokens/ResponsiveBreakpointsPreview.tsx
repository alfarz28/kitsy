import type { PreviewProps } from '../../types';
import { BreakpointInspector } from '@/features/breakpoints/BreakpointInspector';
import { TIERS, type TierId } from '@/features/breakpoints/tiers';
import { str } from '../kit';

export function ResponsiveBreakpointsPreview({ values }: PreviewProps) {
  const raw = str(values, 'tier', 'lg');
  const tier = (TIERS.some((t) => t.id === raw) ? raw : 'lg') as TierId;
  const approach = str(values, 'approach', 'up') === 'down' ? 'down' : 'up';
  return <BreakpointInspector key={`${tier}-${approach}`} initialTier={tier} approach={approach} />;
}
