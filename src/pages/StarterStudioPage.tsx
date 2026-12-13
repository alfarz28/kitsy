import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, RotateCcw } from 'lucide-react';
import { useRouteStarter } from '@/features/route-starter/useRouteStarter';
import { STARTER_PRESETS, getStarterPreset } from '@/features/route-starter/presets';
import { generateStarterSnippet } from '@/features/route-starter/generators';
import { RouteListEditor } from '@/features/route-starter/RouteListEditor';
import { FolderTree, RouteMap, RouteSimulator } from '@/features/route-starter/StarterPreviews';
import { FRAMEWORKS, type StarterFramework, type StarterOptions } from '@/features/route-starter/types';
import { projectSlug } from '@/features/route-starter/routes';
import { CodePanel, joinFiles } from '@/components/module/CodePanel';
import { StackIcon } from '@/components/module/StackIcon';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { downloadText } from '@/lib/download';
import { usePageTitle } from '@/lib/usePageTitle';

const TOGGLES: { key: keyof Pick<StarterOptions, 'tailwind' | 'authGuard' | 'layoutShell' | 'lazy'>; label: string; hint: string }[] = [
  { key: 'tailwind', label: 'Tailwind CSS', hint: 'Utility classes in stubs, or a small hand-written stylesheet' },
  { key: 'authGuard', label: 'Auth guard', hint: 'Session store plus a guard that enforces each route’s access' },
  { key: 'layoutShell', label: 'Layout shell', hint: 'Public header, app sidebar and centered auth layouts' },
  { key: 'lazy', label: 'Lazy loading', hint: 'One file per page, loaded on first visit' },
];

export function StarterStudioPage() {
  usePageTitle('Project & Route Starter');
  const [params] = useSearchParams();
  const api = useRouteStarter({ preset: params.get('preset'), framework: params.get('framework') });
  const { config } = api;
  const { options } = config;
  const presetId = useId();
  const frameworkId = useId();
  const nameId = useId();
  const preset = getStarterPreset(api.presetId);

  const snippet = useMemo(() => generateStarterSnippet(config), [config]);
  const setupScript = snippet.files[0];
  const tsLocked = options.framework === 'angular';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Project & Route Starter</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Pick a framework, edit the route list, and copy a setup script plus typed router, guard and nav files built from that list. Changes are saved in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid gap-1.5">
            <label htmlFor={presetId} className="font-mono text-[11px] text-muted-foreground">
              Starter preset
            </label>
            <Select
              id={presetId}
              value={api.presetId}
              onChange={api.loadPreset}
              options={STARTER_PRESETS.map((p) => ({ value: p.id, label: p.label, description: p.description }))}
              className="w-[210px]"
              size="md"
              menuMinWidth={320}
            />
          </div>
          <Button variant="outline" onClick={api.resetToPreset} title={`Restore ${preset.label} routes and options`}>
            <RotateCcw size={13} aria-hidden /> Reset to preset
          </Button>
          <Button variant="outline" onClick={() => downloadText('01-setup.sh', setupScript.code, 'text/x-shellscript')}>
            <Download size={13} aria-hidden /> Download setup script
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <section aria-labelledby="project-heading" className="grid content-start gap-5 rounded-xl border border-border p-4">
          <h2 id="project-heading" className="text-sm font-semibold">
            Project
          </h2>
          <div className="grid gap-1.5">
            <label htmlFor={nameId} className="font-mono text-[11px] text-muted-foreground">
              Folder name
            </label>
            <Input id={nameId} value={config.projectName} onChange={(e) => api.setProjectName(e.target.value)} className="font-mono text-[12px]" spellCheck={false} autoComplete="off" />
            {projectSlug(config.projectName) !== config.projectName && (
              <p className="text-[11.5px] text-muted-foreground">
                Written as <code className="font-mono">{projectSlug(config.projectName)}</code>
              </p>
            )}
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={frameworkId} className="font-mono text-[11px] text-muted-foreground">
              Framework
            </label>
            <Select
              id={frameworkId}
              value={options.framework}
              onChange={(v) => api.setOption('framework', v as StarterFramework)}
              options={FRAMEWORKS.map((f) => ({ value: f.id, label: f.label, description: f.description, icon: <StackIcon stack={f.id} size={16} /> }))}
              className="w-full"
              size="md"
              menuMinWidth={260}
            />
          </div>
          <div className="grid gap-2">
            <span className="font-mono text-[11px] text-muted-foreground">Options</span>
            <Switch
              checked={tsLocked || options.typescript}
              onChange={(v) => api.setOption('typescript', v)}
              label={tsLocked ? 'TypeScript (required by Angular)' : 'TypeScript'}
              disabled={tsLocked}
            />
            {TOGGLES.map((t) => (
              <div key={t.key} className="grid gap-0.5">
                <Switch checked={options[t.key]} onChange={(v) => api.setOption(t.key, v)} label={t.label} />
                <span className="pl-10 text-[11.5px] leading-4 text-muted-foreground">{t.hint}</span>
              </div>
            ))}
          </div>
          <p className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">{preset.description}</p>
        </section>

        <section aria-labelledby="routes-heading" className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="routes-heading" className="text-sm font-semibold">
              Route list
            </h2>
            <span className="font-mono text-[11px] text-muted-foreground">{config.routes.length} routes</span>
          </div>
          <RouteListEditor api={api} />
        </section>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.2fr)]">
        <section aria-labelledby="tree-heading" className="min-w-0 rounded-xl border border-border p-4">
          <h2 id="tree-heading" className="mb-3 text-sm font-semibold">
            Folder tree
          </h2>
          <div className="scrollbar-thin max-h-[420px] overflow-auto overscroll-contain" data-lenis-prevent>
            <FolderTree files={snippet.files} />
          </div>
        </section>
        <section aria-labelledby="map-heading" className="min-w-0 rounded-xl border border-border p-4">
          <h2 id="map-heading" className="mb-3 text-sm font-semibold">
            Route map
          </h2>
          <RouteMap routes={config.routes} />
        </section>
        <section aria-labelledby="nav-heading" className="min-w-0">
          <h2 id="nav-heading" className="mb-3 text-sm font-semibold">
            Navigation preview
          </h2>
          <div className="relative">
            <FrameCorners />
            <RouteSimulator routes={config.routes} authGuard={options.authGuard} layoutShell={options.layoutShell} />
          </div>
        </section>
      </div>

      <section aria-labelledby="output-heading" className="mt-10">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="output-heading" className="text-lg font-semibold tracking-[-0.015em]">
            Generated files
          </h2>
          <span className="text-xs text-muted-foreground">
            {snippet.files.length} files. Identical input always produces identical output.
          </span>
        </div>
        <CodePanel snippets={[snippet]} idPrefix="starter-code" />
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => downloadText(`${projectSlug(config.projectName)}-starter.txt`, joinFiles(snippet.files), 'text/plain')}>
            <Download size={13} aria-hidden /> Download all as one file
          </Button>
        </div>
      </section>
    </div>
  );
}
