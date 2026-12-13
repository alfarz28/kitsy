import { useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import type { PreviewProps, PreviewValues } from '@/registry/types';
import { cn } from '@/lib/cn';

interface ScaledPreviewProps {
  Preview: ComponentType<PreviewProps>;
  values: PreviewValues;
  theme: 'light' | 'dark';
  /** Logical render width before scaling. */
  baseWidth?: number;
  /** Logical render height (frame aspect = baseWidth / baseHeight). */
  baseHeight?: number;
  className?: string;
}

/** Renders a preview at a fixed logical size and scales it down to fit its card. Non-interactive (inert). */
export function ScaledPreview({ Preview, values, theme, baseWidth = 1200, baseHeight = 760, className }: ScaledPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / baseWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [baseWidth]);

  return (
    <div ref={hostRef} className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio: `${baseWidth} / ${baseHeight}` }}>
      <div
        inert
        aria-hidden
        className={cn(theme === 'dark' ? 'preview-dark' : 'preview-light', '@container pointer-events-none absolute left-0 top-0 origin-top-left select-none')}
        style={{ width: baseWidth, height: baseHeight, transform: `scale(${scale})` }}
      >
        <Preview values={values} theme={theme} />
      </div>
    </div>
  );
}
