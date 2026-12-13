import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { PreviewProps } from '../../types';
import { presetConfig } from '@/features/route-starter/presets';
import { generateStarterFiles } from '@/features/route-starter/generators';
import { FolderTree, RouteMap, RouteSimulator } from '@/features/route-starter/StarterPreviews';
import type { StarterFramework } from '@/features/route-starter/types';
import { str } from '../kit';

const FRAMEWORKS: StarterFramework[] = ['react', 'nextjs', 'vue', 'angular'];

/** Runs the studio's own generator and route checks on the chosen preset. */
export function ProjectRouteSetupPreview({ values }: PreviewProps) {
  const preset = str(values, 'preset', 'saas');
  const raw = str(values, 'framework', 'react');
  const framework = (FRAMEWORKS as string[]).includes(raw) ? (raw as StarterFramework) : 'react';
  const config = useMemo(() => presetConfig(preset, { framework, typescript: true }), [preset, framework]);
  const files = useMemo(() => generateStarterFiles(config), [config]);

  return (
    <div className="@container w-full max-w-5xl">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-4">
          <section aria-label="Route map" className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-[13px] font-semibold text-foreground">routeList</p>
            <RouteMap routes={config.routes} />
          </section>
          <section aria-label="Generated folder tree" className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-[13px] font-semibold text-foreground">Files</p>
            <div className="scrollbar-thin max-h-[260px] overflow-auto" data-lenis-prevent>
              <FolderTree files={files} />
            </div>
          </section>
        </div>
        <div className="grid content-start gap-3">
          <RouteSimulator key={preset} routes={config.routes} authGuard={config.options.authGuard} layoutShell={config.options.layoutShell} />
          <p className="text-[12px] leading-5 text-muted-foreground">
            Nav links, redirects and the 403 state all come from the route list above.{' '}
            <Link
              to={`/studio/starter?preset=${preset}&framework=${framework}`}
              className="focus-ring rounded font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              Edit these routes in the Route Starter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
