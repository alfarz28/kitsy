import { AppWindow, Component, Palette, PanelsTopLeft, ShieldCheck, Wrench, type LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

const ICONS: Record<string, ComponentType<LucideProps>> = {
  palette: Palette,
  component: Component,
  'panels-top-left': PanelsTopLeft,
  'app-window': AppWindow,
  'shield-check': ShieldCheck,
  wrench: Wrench,
};

export function CategoryIcon({ name, ...props }: LucideProps & { name: string }) {
  const Icon = ICONS[name] ?? Component;
  return <Icon strokeWidth={1.75} aria-hidden {...props} />;
}
