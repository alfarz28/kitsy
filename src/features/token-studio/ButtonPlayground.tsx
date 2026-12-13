import { useId, useMemo, useState } from 'react';
import { ArrowRight, LoaderCircle, Plus } from 'lucide-react';
import { Segmented } from '@/components/ui/Segmented';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { ExportPanel } from '@/components/module/ExportPanel';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/cn';
import { generateButtonExports, previewStyle } from './button-generators';
import { DEFAULT_BUTTON, SIZE_TOKENS, type ButtonConfig } from './button-types';

type Option<T extends string> = { value: T; label: string };
const opts = <T extends string>(...values: T[]): Option<T>[] => values.map((v) => ({ value: v, label: v === 'icon-only' ? 'Icon only' : v[0].toUpperCase() + v.slice(1) }));

export function ButtonPlayground() {
  const { resolved } = useTheme();
  const [config, setConfig] = useState<ButtonConfig>(DEFAULT_BUTTON);
  const [canvas, setCanvas] = useState<'light' | 'dark'>(resolved);
  const [interaction, setInteraction] = useState<'rest' | 'hover' | 'active'>('rest');
  const [clicks, setClicks] = useState(0);
  const labelId = useId();

  const exports = useMemo(() => generateButtonExports(config), [config]);
  const set = <K extends keyof ButtonConfig>(key: K) => (value: ButtonConfig[K]) => setConfig((c) => ({ ...c, [key]: value }));
  const iconSize = SIZE_TOKENS[config.size].icon;
  const busy = config.state === 'loading';
  const disabled = config.state !== 'default';
  const text = config.label.trim() || 'Button';

  const style = previewStyle(config, canvas, interaction);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section aria-labelledby="button-controls" className="flex min-w-0 flex-col gap-4 rounded-xl border border-border p-4">
          <h2 id="button-controls" className="sr-only">Button controls</h2>
          <Row label="Variant"><Segmented size="xs" ariaLabel="Variant" value={config.variant} onChange={set('variant')} options={opts('primary', 'secondary', 'outline', 'ghost', 'destructive')} className="flex-wrap" /></Row>
          <Row label="Size"><Segmented size="xs" ariaLabel="Size" value={config.size} onChange={set('size')} options={[{ value: 'sm', label: 'SM' }, { value: 'md', label: 'MD' }, { value: 'lg', label: 'LG' }]} /></Row>
          <Row label="Radius"><Segmented size="xs" ariaLabel="Radius" value={config.radius} onChange={set('radius')} options={opts('none', 'sm', 'md', 'lg', 'full')} /></Row>
          <Row label="Elevation"><Segmented size="xs" ariaLabel="Elevation" value={config.elevation} onChange={set('elevation')} options={opts('none', 'subtle', 'elevated')} /></Row>
          <Row label="Icon"><Segmented size="xs" ariaLabel="Icon" value={config.icon} onChange={set('icon')} options={opts('none', 'leading', 'trailing', 'icon-only')} className="flex-wrap" /></Row>
          <Row label="State"><Segmented size="xs" ariaLabel="State" value={config.state} onChange={set('state')} options={opts('default', 'loading', 'disabled')} /></Row>
          <div className="grid gap-1.5">
            <label htmlFor={labelId} className="font-mono text-[11px] text-muted-foreground">Label</label>
            <Input id={labelId} value={config.label} maxLength={40} onChange={(e) => set('label')(e.target.value)} />
          </div>
          <Button variant="ghost" size="xs" className="justify-self-start" onClick={() => setConfig(DEFAULT_BUTTON)}>Reset to defaults</Button>
        </section>

        <section aria-labelledby="button-preview" className="flex min-w-0 flex-col rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
            <h2 id="button-preview" className="mr-auto font-mono text-[11px] text-muted-foreground">Preview</h2>
            <Segmented size="xs" ariaLabel="Force interaction state" value={interaction} onChange={setInteraction} options={[{ value: 'rest', label: 'Live' }, { value: 'hover', label: 'Hover' }, { value: 'active', label: 'Pressed' }]} />
            <Segmented size="xs" ariaLabel="Canvas" value={canvas} onChange={setCanvas} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
          </div>
          <div className={cn(canvas === 'dark' ? 'preview-dark' : 'preview-light', 'relative m-3 flex min-h-[300px] flex-1 flex-col items-center justify-center gap-6 rounded-lg p-8')}>
            <FrameCorners />
            <PlaygroundButton config={config} style={style} canvas={canvas} forced={interaction !== 'rest'} busy={busy} disabled={disabled} onClick={() => setClicks((n) => n + 1)}>
              {busy ? <LoaderCircle size={iconSize} className="animate-spin" aria-hidden /> : config.icon === 'leading' || config.icon === 'icon-only' ? <Plus size={iconSize} aria-hidden /> : null}
              {config.icon === 'icon-only' ? <span className="sr-only">{text}</span> : <span>{text}</span>}
              {config.icon === 'trailing' && !busy && <ArrowRight size={iconSize} aria-hidden />}
            </PlaygroundButton>
            <p className="text-center text-xs text-muted-foreground" aria-live="polite">
              {disabled ? `The button is ${config.state} and ignores clicks.` : clicks ? `Clicked ${clicks} ${clicks === 1 ? 'time' : 'times'}. Press Tab to check the focus ring.` : 'Hover, press, or Tab to the button to test its states.'}
            </p>
          </div>
        </section>
      </div>
      <section aria-labelledby="button-export" className="min-w-0">
        <h2 id="button-export" className="mb-3 text-lg font-semibold tracking-[-0.015em]">Export</h2>
        <ExportPanel tabs={exports} idPrefix="button-export" />
      </section>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

interface PlaygroundButtonProps {
  config: ButtonConfig;
  style: ReturnType<typeof previewStyle>;
  canvas: 'light' | 'dark';
  forced: boolean;
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

/** Live button: real hover/active styles come from CSS variables so the exported values are what you see. */
function PlaygroundButton({ config, style, canvas, forced, busy, disabled, onClick, children }: PlaygroundButtonProps) {
  const hover = previewStyle(config, canvas, 'hover').background;
  const active = previewStyle(config, canvas, 'active').background;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-label={config.icon === 'icon-only' ? config.label || 'Button' : undefined}
      style={{ ...style, ['--pg-bg' as string]: style.background, ['--pg-hover' as string]: forced ? style.background : hover, ['--pg-active' as string]: forced ? style.background : active, background: undefined }}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors',
        'bg-[var(--pg-bg)] enabled:hover:bg-[var(--pg-hover)] enabled:active:bg-[var(--pg-active)]',
        'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-50',
      )}
    >
      {children}
    </button>
  );
}
