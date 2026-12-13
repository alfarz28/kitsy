import { useId } from 'react';
import type { PreviewControl, PreviewValues } from '@/registry/types';
import { Segmented } from '@/components/ui/Segmented';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';

interface ControlBarProps {
  controls: PreviewControl[];
  values: PreviewValues;
  onChange: (key: string, value: string | boolean) => void;
}

export function ControlBar({ controls, values, onChange }: ControlBarProps) {
  if (!controls.length) return null;
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3 border-b border-border px-3 py-3">
      {controls.map((control) => (
        <ControlField key={control.key} control={control} value={values[control.key]} onChange={(v) => onChange(control.key, v)} />
      ))}
    </div>
  );
}

function ControlField({ control, value, onChange }: { control: PreviewControl; value: string | boolean | undefined; onChange: (v: string | boolean) => void }) {
  const id = useId();
  if (control.type === 'boolean') {
    return <Switch checked={Boolean(value)} onChange={onChange} label={control.label} className="h-7" />;
  }
  const current = typeof value === 'string' ? value : control.defaultValue;
  return (
    <div className="grid gap-1.5">
      <span id={id} className="font-mono text-[11px] text-muted-foreground">
        {control.label}
      </span>
      {control.type === 'segmented' ? (
        <Segmented size="xs" ariaLabel={control.label} value={current} onChange={onChange} options={control.options} />
      ) : (
        <Select aria-labelledby={id} value={current} onChange={onChange} options={control.options} className="min-w-[140px]" />
      )}
    </div>
  );
}
