import { useMemo, useState } from 'react';
import { Copy as Duplicate, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Segmented } from '@/components/ui/Segmented';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';
import { Switch } from '@/components/ui/Switch';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { ExportPanel } from '@/components/module/ExportPanel';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/cn';
import { SHADOW_PRESETS, layerId } from './shadow-presets';
import { generateShadowExports, layerToCss, shadowValue } from './shadow-generators';
import { MAX_LAYERS, SHADOW_LIMITS, type ShadowLayer, type ShadowToken } from './shadow-types';

type Target = 'card' | 'button' | 'input' | 'dialog';

export function ShadowPlayground() {
  const { resolved } = useTheme();
  const [presetId, setPresetId] = useState('elevated');
  const [token, setToken] = useState<ShadowToken>(() => SHADOW_PRESETS[2].build());
  const [selected, setSelected] = useState(0);
  const [canvas, setCanvas] = useState<'light' | 'dark'>(resolved);
  const [target, setTarget] = useState<Target>('card');
  const [hairline, setHairline] = useState(true);

  const exports = useMemo(() => generateShadowExports(token), [token]);
  const value = shadowValue(token);
  const layer = token.layers[Math.min(selected, token.layers.length - 1)];

  const applyPreset = (id: string) => {
    const preset = SHADOW_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    setToken(preset.build());
    setSelected(0);
  };

  const patchLayer = (patch: Partial<ShadowLayer>) =>
    setToken((t) => ({ ...t, layers: t.layers.map((l) => (l.id === layer.id ? { ...l, ...patch } : l)) }));

  const addLayer = () => {
    if (token.layers.length >= MAX_LAYERS) return;
    setToken((t) => ({ ...t, layers: [...t.layers, { id: layerId(), x: 0, y: 4, blur: 12, spread: -2, opacity: 12, color: '#09090b', inset: false, enabled: true }] }));
    setSelected(token.layers.length);
  };

  const duplicateLayer = () => {
    if (token.layers.length >= MAX_LAYERS) return;
    setToken((t) => ({ ...t, layers: [...t.layers, { ...layer, id: layerId() }] }));
    setSelected(token.layers.length);
  };

  const removeLayer = (id: string) => {
    if (token.layers.length <= 1) return;
    setToken((t) => ({ ...t, layers: t.layers.filter((l) => l.id !== id) }));
    setSelected(0);
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section aria-labelledby="shadow-controls" className="flex min-w-0 flex-col gap-5 rounded-xl border border-border p-4">
          <h2 id="shadow-controls" className="sr-only">Shadow controls</h2>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="grid min-w-0 gap-1.5">
              <label htmlFor="shadow-preset" className="font-mono text-[11px] text-muted-foreground">Preset</label>
              <Select id="shadow-preset" value={presetId} onChange={applyPreset} options={SHADOW_PRESETS.map((p) => ({ value: p.id, label: p.label }))} className="w-full min-w-0" />
            </div>
            <div className="grid min-w-0 gap-1.5">
              <label htmlFor="shadow-name" className="font-mono text-[11px] text-muted-foreground">Token name</label>
              <Input id="shadow-name" value={token.name} onChange={(e) => setToken((t) => ({ ...t, name: e.target.value }))} className="min-w-0 font-mono text-[12px]" spellCheck={false} />
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium">Layers</span>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{token.layers.length}/{MAX_LAYERS}</span>
            </div>
            <ul className="flex min-w-0 flex-col gap-1">
              {token.layers.map((l, i) => (
                <li key={l.id} className={cn('flex min-w-0 items-center gap-1 rounded-md border pl-1', i === selected ? 'border-border-strong bg-surface-subtle' : 'border-transparent')}>
                  <button type="button" onClick={() => setSelected(i)} aria-pressed={i === selected} className="focus-ring flex min-w-0 flex-1 items-center gap-2 rounded px-1.5 py-1.5 text-left">
                    <span className="h-4 w-4 shrink-0 rounded border border-border" style={{ background: l.color, opacity: Math.max(0.15, l.opacity / 100) }} aria-hidden />
                    <span className={cn('truncate font-mono text-[11.5px]', !l.enabled && 'text-muted-foreground line-through')}>{layerToCss(l)}</span>
                  </button>
                  <Button variant="ghost" size="icon-sm" onClick={() => setToken((t) => ({ ...t, layers: t.layers.map((x) => (x.id === l.id ? { ...x, enabled: !x.enabled } : x)) }))} aria-label={l.enabled ? `Hide layer ${i + 1}` : `Show layer ${i + 1}`}>
                    {l.enabled ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => removeLayer(l.id)} disabled={token.layers.length <= 1} aria-label={`Remove layer ${i + 1}`}>
                    <Trash2 size={14} aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="xs" onClick={addLayer} disabled={token.layers.length >= MAX_LAYERS}><Plus size={12} aria-hidden /> Add layer</Button>
              <Button variant="ghost" size="xs" onClick={duplicateLayer} disabled={token.layers.length >= MAX_LAYERS}><Duplicate size={12} aria-hidden /> Duplicate</Button>
            </div>
          </div>

          <fieldset className="flex min-w-0 flex-col gap-4 border-t border-border pt-4">
            <legend className="sr-only">Layer {selected + 1} settings</legend>
            <span className="text-xs font-medium">Layer {selected + 1}</span>
            <Slider label="Offset X" value={layer.x} min={SHADOW_LIMITS.x[0]} max={SHADOW_LIMITS.x[1]} onChange={(x) => patchLayer({ x })} />
            <Slider label="Offset Y" value={layer.y} min={SHADOW_LIMITS.y[0]} max={SHADOW_LIMITS.y[1]} onChange={(y) => patchLayer({ y })} />
            <Slider label="Blur" value={layer.blur} min={SHADOW_LIMITS.blur[0]} max={SHADOW_LIMITS.blur[1]} onChange={(blur) => patchLayer({ blur })} />
            <Slider label="Spread" value={layer.spread} min={SHADOW_LIMITS.spread[0]} max={SHADOW_LIMITS.spread[1]} onChange={(spread) => patchLayer({ spread })} />
            <Slider label="Opacity" value={layer.opacity} min={0} max={100} unit="%" onChange={(opacity) => patchLayer({ opacity })} />
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <input type="color" value={layer.color} onChange={(e) => patchLayer({ color: e.target.value })} className="focus-ring h-7 w-9 rounded border border-border bg-transparent p-0.5" aria-label="Shadow color" />
                <span className="font-mono text-[11px] text-foreground">{layer.color}</span>
              </label>
              <Switch checked={layer.inset} onChange={(inset) => patchLayer({ inset })} label="Inset" />
            </div>
          </fieldset>
        </section>

        <section aria-labelledby="shadow-preview" className="flex min-w-0 flex-col rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
            <h2 id="shadow-preview" className="mr-auto font-mono text-[11px] text-muted-foreground">Preview</h2>
            <Segmented size="xs" ariaLabel="Preview target" value={target} onChange={setTarget} options={[{ value: 'card', label: 'Card' }, { value: 'button', label: 'Button' }, { value: 'input', label: 'Input' }, { value: 'dialog', label: 'Dialog' }]} />
            <Segmented size="xs" ariaLabel="Canvas" value={canvas} onChange={setCanvas} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
            <Switch checked={hairline} onChange={setHairline} label="Hairline" />
          </div>
          <div className={cn(canvas === 'dark' ? 'preview-dark' : 'preview-light', 'relative m-3 flex min-h-[360px] flex-1 items-center justify-center rounded-lg p-8')}>
            <FrameCorners />
            <ShadowTarget target={target} shadow={value} hairline={hairline} />
          </div>
          <div className="border-t border-border px-3 py-2">
            <code className="block break-all font-mono text-[11.5px] leading-5 text-muted-foreground">box-shadow: {value};</code>
          </div>
        </section>
      </div>

      <section aria-labelledby="shadow-export" className="min-w-0">
        <h2 id="shadow-export" className="mb-3 text-lg font-semibold tracking-[-0.015em]">Export</h2>
        <ExportPanel tabs={exports} idPrefix="shadow-export" />
      </section>
    </div>
  );
}

function ShadowTarget({ target, shadow, hairline }: { target: Target; shadow: string; hairline: boolean }) {
  const border = hairline ? 'border border-border' : 'border border-transparent';
  if (target === 'button')
    return <button type="button" className={cn('focus-ring h-10 rounded-md bg-surface px-5 text-sm font-medium text-foreground', border)} style={{ boxShadow: shadow }}>Save changes</button>;
  if (target === 'input')
    return (
      <label className="grid w-full max-w-xs gap-1.5 text-sm font-medium">
        Workspace URL
        <input className={cn('focus-ring h-10 rounded-md bg-surface px-3 text-sm font-normal', border)} style={{ boxShadow: shadow }} defaultValue="acme.kitsy.dev" />
      </label>
    );
  if (target === 'dialog')
    return (
      <div className={cn('w-full max-w-sm rounded-xl bg-surface p-5', border)} style={{ boxShadow: shadow }}>
        <p className="text-[15px] font-semibold">Archive project?</p>
        <p className="mt-1 text-sm text-muted-foreground">Members lose write access. You can restore it from settings.</p>
        <div className="mt-5 flex justify-end gap-2">
          <span className="inline-flex h-8 items-center rounded-md border border-border px-3 text-xs font-medium">Cancel</span>
          <span className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground">Archive</span>
        </div>
      </div>
    );
  return (
    <div className={cn('w-full max-w-xs rounded-lg bg-surface p-5', border)} style={{ boxShadow: shadow }}>
      <p className="font-mono text-[11px] text-muted-foreground">Deployments</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">128</p>
      <p className="mt-1 text-xs text-muted-foreground">Sample card content for judging elevation</p>
    </div>
  );
}
