import type { ShadowLayer, ShadowToken } from './shadow-types';

let seq = 0;
export const layerId = () => `layer-${++seq}`;

const L = (x: number, y: number, blur: number, spread: number, opacity: number, color = '#09090b', inset = false): ShadowLayer => ({
  id: layerId(),
  x,
  y,
  blur,
  spread,
  opacity,
  color,
  inset,
  enabled: true,
});

export interface ShadowPreset {
  id: string;
  label: string;
  build: () => ShadowToken;
}

export const SHADOW_PRESETS: ShadowPreset[] = [
  { id: 'hairline', label: 'Hairline Crisp', build: () => ({ name: 'shadow-hairline', layers: [L(0, 0, 0, 1, 8), L(0, 1, 2, 0, 5)] }) },
  { id: 'card', label: 'Card Subtle', build: () => ({ name: 'shadow-card', layers: [L(0, 1, 2, 0, 6), L(0, 1, 3, 0, 10)] }) },
  { id: 'elevated', label: 'Linear Elevated', build: () => ({ name: 'shadow-elevated', layers: [L(0, 0, 0, 1, 6), L(0, 2, 4, -1, 8), L(0, 8, 24, -6, 16)] }) },
  { id: 'popover', label: 'Floating Popover', build: () => ({ name: 'shadow-popover', layers: [L(0, 0, 0, 1, 8), L(0, 4, 8, -2, 10), L(0, 16, 32, -8, 22)] }) },
  { id: 'modal', label: 'Modal Deep', build: () => ({ name: 'shadow-modal', layers: [L(0, 0, 0, 1, 8), L(0, 8, 16, -4, 12), L(0, 24, 48, -12, 28), L(0, 48, 96, -24, 20)] }) },
  { id: 'inset', label: 'Inset Field', build: () => ({ name: 'shadow-inset', layers: [L(0, 1, 2, 0, 8, '#09090b', true), L(0, 0, 0, 1, 10, '#09090b', true)] }) },
];
