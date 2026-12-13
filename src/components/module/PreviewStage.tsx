import { useEffect, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { Expand, Monitor, Moon, RotateCcw, Smartphone, Sun, Tablet, X } from 'lucide-react';
import type { ModuleDefinition, PreviewProps, PreviewValues } from '@/registry/types';
import { defaultControlValues } from '@/registry';
import { useTheme } from '@/context/ThemeContext';
import { Segmented } from '@/components/ui/Segmented';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { ControlBar } from './ControlBar';

type Viewport = 'desktop' | 'tablet' | 'mobile';
const WIDTHS: Record<Viewport, number | null> = { desktop: null, tablet: 768, mobile: 375 };

interface PreviewStageProps {
  module: ModuleDefinition;
  Preview: ComponentType<PreviewProps>;
}

export function PreviewStage({ module, Preview }: PreviewStageProps) {
  const { resolved } = useTheme();
  const [values, setValues] = useState<PreviewValues>(() => defaultControlValues(module));
  const [viewport, setViewport] = useState<Viewport>(module.defaultViewport ?? 'desktop');
  const [surface, setSurface] = useState<'light' | 'dark'>(resolved);
  const [fullscreen, setFullscreen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const canResize = module.supportsViewportSwitch !== false;
  const bleed = module.category === 'layouts' || module.category === 'pages';
  const canExpand = bleed;
  const width = canResize ? WIDTHS[viewport] : null;

  const reset = () => {
    setValues(defaultControlValues(module));
    setViewport(module.defaultViewport ?? 'desktop');
    setResetKey((k) => k + 1);
  };

  const frame = (
    <div
      key={resetKey}
      className={cn(
        surface === 'dark' ? 'preview-dark' : 'preview-light',
        '@container relative mx-auto w-full overflow-hidden font-sans transition-[max-width] duration-300 ease-out',
        width && 'rounded-lg border border-border-strong',
      )}
      style={{ maxWidth: width ?? '100%' }}
    >
      <div className={cn(bleed ? 'min-h-[420px]' : 'flex min-h-[340px] items-center justify-center p-6 sm:p-10')}>
        <Preview values={values} theme={surface} />
      </div>
    </div>
  );

  return (
    <section aria-label="Live preview" className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <span className="mr-auto font-mono text-[11px] text-muted-foreground">Preview</span>
        {canResize && (
          <Segmented
            size="xs"
            ariaLabel="Viewport width"
            value={viewport}
            onChange={setViewport}
            options={[
              { value: 'desktop', label: <><Monitor size={13} aria-hidden /><span className="hidden sm:inline">Desktop</span></>, title: 'Desktop (100%)' },
              { value: 'tablet', label: <><Tablet size={13} aria-hidden /><span className="hidden sm:inline">Tablet</span></>, title: 'Tablet (768px)' },
              { value: 'mobile', label: <><Smartphone size={13} aria-hidden /><span className="hidden sm:inline">Mobile</span></>, title: 'Mobile (375px)' },
            ]}
          />
        )}
        <Segmented
          size="xs"
          ariaLabel="Preview surface theme"
          value={surface}
          onChange={setSurface}
          options={[
            { value: 'light', label: <><Sun size={13} aria-hidden /><span className="sr-only sm:not-sr-only">Light</span></> },
            { value: 'dark', label: <><Moon size={13} aria-hidden /><span className="sr-only sm:not-sr-only">Dark</span></> },
          ]}
        />
        <Button size="xs" variant="ghost" onClick={reset} title="Reset controls">
          <RotateCcw size={13} aria-hidden />
          <span className="hidden sm:inline">Reset</span>
        </Button>
        {canExpand && (
          <Button size="xs" variant="ghost" onClick={() => setFullscreen(true)} aria-label="Open fullscreen preview" title="Fullscreen">
            <Expand size={13} aria-hidden />
          </Button>
        )}
      </div>
      <ControlBar controls={module.controls} values={values} onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }))} />
      <div className="bg-surface-subtle p-3 sm:p-4">
        {width && (
          <div className="mb-2 text-center font-mono text-[11px] tabular-nums text-muted-foreground">
            {width}px
          </div>
        )}
        <div className="overflow-x-auto">{frame}</div>
      </div>
      {fullscreen && (
        <FullscreenPreview title={module.title} onClose={() => setFullscreen(false)} surface={surface}>
          <Preview values={values} theme={surface} />
        </FullscreenPreview>
      )}
    </section>
  );
}

function FullscreenPreview({ title, onClose, surface, children }: { title: string; onClose: () => void; surface: 'light' | 'dark'; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${title} fullscreen preview`} className="animate-fade-in fixed inset-0 z-[70] flex flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="text-sm font-medium">{title}</span>
        <Button size="sm" variant="outline" onClick={onClose} autoFocus>
          <X size={14} aria-hidden /> Close
        </Button>
      </div>
      <div className={cn(surface === 'dark' ? 'preview-dark' : 'preview-light', '@container flex-1 overflow-auto')}>{children}</div>
    </div>,
    document.body,
  );
}
