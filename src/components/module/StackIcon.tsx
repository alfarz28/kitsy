import { getStack } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { cn } from '@/lib/cn';

/**
 * Local SVG marks from src/assets/logos, inlined (not <img>) so the monochrome
 * marks (Next.js, Express, Prisma) inherit `currentColor` and follow the theme.
 */
const RAW = import.meta.glob('../../assets/logos/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const SVG_BY_STACK = new Map<string, string>(
  Object.entries(RAW).map(([path, svg]) => [path.slice(path.lastIndexOf('/') + 1, -4), svg.replace('<svg ', '<svg width="100%" height="100%" focusable="false" ')]),
);

export function hasStackIcon(stack: StackId): boolean {
  return SVG_BY_STACK.has(stack);
}

interface StackIconProps {
  stack: StackId;
  size?: number;
  className?: string;
  /** Set when the icon is the only thing naming the stack (no visible label next to it). */
  label?: boolean;
}

export function StackIcon({ stack, size = 14, className, label = false }: StackIconProps) {
  const svg = SVG_BY_STACK.get(stack);
  const name = getStack(stack).label;
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      {...(label ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })}
      // Repository-owned SVG files only; never user input.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
