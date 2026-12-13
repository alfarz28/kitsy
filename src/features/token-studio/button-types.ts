export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonRadius = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type ButtonElevation = 'none' | 'subtle' | 'elevated';
export type ButtonIcon = 'none' | 'leading' | 'trailing' | 'icon-only';
export type ButtonState = 'default' | 'loading' | 'disabled';

export interface ButtonConfig {
  variant: ButtonVariant;
  size: ButtonSize;
  radius: ButtonRadius;
  elevation: ButtonElevation;
  icon: ButtonIcon;
  state: ButtonState;
  label: string;
}

export const DEFAULT_BUTTON: ButtonConfig = {
  variant: 'primary',
  size: 'md',
  radius: 'md',
  elevation: 'subtle',
  icon: 'leading',
  state: 'default',
  label: 'Create project',
};

interface Palette {
  bg: string;
  fg: string;
  border: string;
  hoverBg: string;
  activeBg: string;
}

export const VARIANT_TOKENS: Record<ButtonVariant, { light: Palette; dark: Palette; tw: string }> = {
  primary: {
    light: { bg: '#18181b', fg: '#fafafa', border: '#18181b', hoverBg: '#27272a', activeBg: '#3f3f46' },
    dark: { bg: '#fafafa', fg: '#18181b', border: '#fafafa', hoverBg: '#e4e4e7', activeBg: '#d4d4d8' },
    tw: 'bg-zinc-900 text-zinc-50 hover:bg-zinc-800 active:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:active:bg-zinc-300',
  },
  secondary: {
    light: { bg: '#f4f4f5', fg: '#18181b', border: '#f4f4f5', hoverBg: '#e4e4e7', activeBg: '#d4d4d8' },
    dark: { bg: '#27272a', fg: '#fafafa', border: '#27272a', hoverBg: '#3f3f46', activeBg: '#52525b' },
    tw: 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 active:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700 dark:active:bg-zinc-600',
  },
  outline: {
    light: { bg: 'transparent', fg: '#18181b', border: '#e4e4e7', hoverBg: '#f4f4f5', activeBg: '#e4e4e7' },
    dark: { bg: 'transparent', fg: '#fafafa', border: '#3f3f46', hoverBg: '#27272a', activeBg: '#3f3f46' },
    tw: 'border border-zinc-200 bg-transparent text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800 dark:active:bg-zinc-700',
  },
  ghost: {
    light: { bg: 'transparent', fg: '#18181b', border: 'transparent', hoverBg: '#f4f4f5', activeBg: '#e4e4e7' },
    dark: { bg: 'transparent', fg: '#fafafa', border: 'transparent', hoverBg: '#27272a', activeBg: '#3f3f46' },
    tw: 'bg-transparent text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-50 dark:hover:bg-zinc-800 dark:active:bg-zinc-700',
  },
  destructive: {
    light: { bg: '#dc2626', fg: '#ffffff', border: '#dc2626', hoverBg: '#b91c1c', activeBg: '#991b1b' },
    dark: { bg: '#dc2626', fg: '#ffffff', border: '#dc2626', hoverBg: '#b91c1c', activeBg: '#991b1b' },
    tw: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
  },
};

export const SIZE_TOKENS: Record<ButtonSize, { height: number; padX: number; font: number; gap: number; icon: number; tw: string; twIcon: string }> = {
  sm: { height: 32, padX: 12, font: 13, gap: 6, icon: 14, tw: 'h-8 px-3 text-[13px] gap-1.5', twIcon: 'h-8 w-8' },
  md: { height: 36, padX: 16, font: 14, gap: 8, icon: 16, tw: 'h-9 px-4 text-sm gap-2', twIcon: 'h-9 w-9' },
  lg: { height: 44, padX: 20, font: 15, gap: 8, icon: 18, tw: 'h-11 px-5 text-[15px] gap-2', twIcon: 'h-11 w-11' },
};

export const RADIUS_TOKENS: Record<ButtonRadius, { css: string; tw: string }> = {
  none: { css: '0px', tw: 'rounded-none' },
  sm: { css: '4px', tw: 'rounded' },
  md: { css: '6px', tw: 'rounded-md' },
  lg: { css: '8px', tw: 'rounded-lg' },
  full: { css: '9999px', tw: 'rounded-full' },
};

export const ELEVATION_TOKENS: Record<ButtonElevation, { css: string; tw: string }> = {
  none: { css: 'none', tw: '' },
  subtle: { css: '0 1px 2px 0 rgb(0 0 0 / 0.06)', tw: 'shadow-[0_1px_2px_0_rgb(0_0_0/0.06)]' },
  elevated: { css: '0 1px 2px 0 rgb(0 0 0 / 0.08), 0 4px 12px -2px rgb(0 0 0 / 0.16)', tw: 'shadow-[0_1px_2px_0_rgb(0_0_0/0.08),0_4px_12px_-2px_rgb(0_0_0/0.16)]' },
};
