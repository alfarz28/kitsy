export interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  /** 0-100 */
  opacity: number;
  /** #rrggbb */
  color: string;
  inset: boolean;
  enabled: boolean;
}

export interface ShadowToken {
  name: string;
  layers: ShadowLayer[];
}

export const SHADOW_LIMITS = {
  x: [-32, 32],
  y: [-32, 64],
  blur: [0, 120],
  spread: [-24, 32],
  opacity: [0, 100],
} as const;

export const MAX_LAYERS = 4;
