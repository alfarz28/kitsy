import { useMemo, useRef, useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { getModule } from '@/registry';
import { getStack } from '@/registry/stacks';
import { CodeBlock } from '@/components/module/CodeBlock';
import { StackIcon } from '@/components/module/StackIcon';
import { FrameCorners } from '@/components/ui/FrameCorners';
import { presetConfig } from '@/features/route-starter/presets';
import { generateStarterFiles } from '@/features/route-starter/generators';
import { RouteSimulator } from '@/features/route-starter/StarterPreviews';
import { RbacTester } from '@/features/rbac-studio/RbacTester';
import { clonePresetConfig } from '@/features/rbac-studio/presets';
import { cn } from '@/lib/cn';
import { useSwapTransition } from './motion';

interface Feature {
  id: string;
  title: string;
  body: string;
  link: { to: string; label: string };
}

const FEATURES: Feature[] = [
  {
    id: 'own',
    title: 'Own every line of code',
    body: 'Modules are files you paste into your repo, not a package you import. Nothing to upgrade, nothing hidden behind an API. The file on the right was generated from a route list and has no Kitsy import.',
    link: { to: '/modules', label: 'Browse the catalog' },
  },
  {
    id: 'stacks',
    title: 'Idiomatic in each stack',
    body: 'The same module is written separately for each stack: hooks in React, composables in Vue, signals in Angular, middleware in Express. These are the real files of the RBAC Permission Engine.',
    link: { to: '/modules/rbac-permission-engine', label: 'Open RBAC Permission Engine' },
  },
  {
    id: 'routes',
    title: 'Route-first project setup',
    body: 'Start from one typed route list. The router, the access guard and the navigation are all derived from it, so a new page is one line. Switch the viewer to see the guard react.',
    link: { to: '/studio/starter', label: 'Open the Route Starter' },
  },
  {
    id: 'studios',
    title: 'Studios that generate code',
    body: 'Model permissions or design tokens visually, then copy the output for your stack. This is the live checker from RBAC Studio, running the SaaS preset.',
    link: { to: '/studio/rbac', label: 'Open RBAC Studio' },
  },
];

function OwnPreview() {
  const code = useMemo(() => {
    const file = generateStarterFiles(presetConfig('saas', { framework: 'react', typescript: true })).find((f) => f.filename === 'src/routes/routeList.ts')!;
    return file.code;
  }, []);
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <p className="border-b border-border bg-surface-subtle px-3 py-2 font-mono text-[11.5px] text-muted-foreground">src/routes/routeList.ts</p>
      <CodeBlock code={code} language="ts" lineNumbers={false} maxHeight="340px" />
    </div>
  );
}

function StacksPreview() {
  const module = getModule('rbac-permission-engine')!;
  return (
    <ul className="grid gap-1.5">
      {module.snippets.map((s) => (
        <li key={s.stack} className="flex min-w-0 items-start gap-3 rounded-md border border-border bg-background px-3 py-2">
          <StackIcon stack={s.stack} size={16} className="mt-0.5" />
          <span className="w-20 shrink-0 text-[13px] font-medium">{getStack(s.stack).label}</span>
          <span className="flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11.5px] text-muted-foreground">
            {s.files.map((f) => (
              <span key={f.filename} className="truncate">
                {f.filename}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

function RoutesPreview() {
  const config = useMemo(() => presetConfig('saas'), []);
  return <RouteSimulator routes={config.routes} />;
}

function StudiosPreview() {
  const config = useMemo(() => clonePresetConfig('saas'), []);
  return <RbacTester config={config} />;
}

const PREVIEWS: Record<string, ComponentType> = {
  own: OwnPreview,
  stacks: StacksPreview,
  routes: RoutesPreview,
  studios: StudiosPreview,
};

export function WhyKitsy() {
  const [openId, setOpenId] = useState(FEATURES[0].id);
  const previewRef = useRef<HTMLDivElement>(null);
  useSwapTransition(previewRef, openId);
  const Preview = PREVIEWS[openId];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-start">
      <ol className="divide-y divide-border border-y border-border">
        {FEATURES.map((f, i) => {
          const open = f.id === openId;
          return (
            <li key={f.id}>
              <h3>
                <button
                  type="button"
                  id={`why-${f.id}`}
                  aria-expanded={open}
                  aria-controls={`why-${f.id}-panel`}
                  onClick={() => setOpenId(f.id)}
                  className="focus-ring flex w-full items-center gap-4 rounded py-4 text-left"
                >
                  <span className={cn('font-mono text-xs tabular-nums', open ? 'text-foreground' : 'text-muted-foreground')}>0{i + 1}</span>
                  <span className={cn('flex-1 text-[17px] font-semibold tracking-[-0.015em]', !open && 'text-muted-foreground')}>{f.title}</span>
                  <ChevronDown size={16} aria-hidden className={cn('text-muted-foreground transition-transform', open && 'rotate-180')} />
                </button>
              </h3>
              <div id={`why-${f.id}-panel`} role="region" aria-labelledby={`why-${f.id}`} hidden={!open} className="pb-5 pl-9">
                <p className="text-sm leading-6 text-muted-foreground">{f.body}</p>
                <Link to={f.link.to} className="focus-ring mt-3 inline-flex rounded text-sm font-medium underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
                  {f.link.label}
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="relative min-w-0 rounded-xl border border-border bg-surface-subtle p-3 sm:p-4">
        <FrameCorners />
        <div ref={previewRef}>
          <Preview key={openId} />
        </div>
      </div>
    </div>
  );
}
