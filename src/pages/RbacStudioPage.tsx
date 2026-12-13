import { useId } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useRbacStudio } from '@/features/rbac-studio/useRbacStudio';
import { RBAC_PRESETS } from '@/features/rbac-studio/presets';
import { normalizeConfig } from '@/features/rbac-studio/evaluator';
import { RbacRolesPanel } from '@/features/rbac-studio/RbacRolesPanel';
import { RbacMatrix } from '@/features/rbac-studio/RbacMatrix';
import { RbacTester } from '@/features/rbac-studio/RbacTester';
import { RbacCodeOutput } from '@/features/rbac-studio/RbacCodeOutput';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { downloadText } from '@/lib/download';
import { usePageTitle } from '@/lib/usePageTitle';

export function RbacStudioPage() {
  usePageTitle('RBAC Studio');
  const api = useRbacStudio();
  const presetSelect = useId();
  const preset = RBAC_PRESETS.find((p) => p.id === api.presetId)!;
  const json = () => JSON.stringify(normalizeConfig(api.config), null, 2);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">RBAC Studio</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Model roles, resources and actions, check any combination with a trace, and copy a permission engine for your stack. Changes are saved in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid gap-1.5">
            <label htmlFor={presetSelect} className="font-mono text-[11px] text-muted-foreground">Starter preset</label>
            <Select
              id={presetSelect}
              value={api.presetId}
              onChange={api.loadPreset}
              options={RBAC_PRESETS.map((p) => ({ value: p.id, label: p.label, description: p.description }))}
              className="w-[200px]"
              size="md"
              menuMinWidth={300}
            />
          </div>
          <Button variant="outline" onClick={api.resetToPreset} title={`Restore ${preset.label} defaults`}>
            <RotateCcw size={13} aria-hidden /> Reset to preset
          </Button>
          <CopyButton text={json} label="Copy JSON" className="h-8" />
          <Button variant="outline" onClick={() => downloadText('rbac-config.json', json())}>
            <Download size={13} aria-hidden /> Export JSON
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section aria-labelledby="model-heading" className="rounded-xl border border-border p-4">
          <h2 id="model-heading" className="mb-1 text-sm font-semibold">Model</h2>
          <p className="mb-4 text-xs text-muted-foreground">{preset.description}</p>
          <RbacRolesPanel api={api} />
        </section>

        <div className="grid min-w-0 content-start gap-6">
          <section aria-labelledby="tester-heading">
            <h2 id="tester-heading" className="mb-2 text-sm font-semibold">Live permission check</h2>
            <div className="relative">
              <FrameCorners />
              <RbacTester config={api.config} />
            </div>
          </section>
          <section aria-labelledby="matrix-heading" className="min-w-0">
            <h2 id="matrix-heading" className="mb-2 text-sm font-semibold">Permission matrix</h2>
            <RbacMatrix api={api} />
          </section>
        </div>
      </div>

      <section aria-labelledby="output-heading" className="mt-10">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="output-heading" className="text-lg font-semibold tracking-[-0.015em]">Generated code</h2>
          <span className="text-xs text-muted-foreground">Regenerates on every edit. Identical input always produces identical output.</span>
        </div>
        <RbacCodeOutput config={api.config} />
      </section>
    </div>
  );
}
