import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FolderTree, Layers, ShieldCheck } from 'lucide-react';
import { modulesInCategory, moduleStacks } from '@/registry';
import { CATEGORIES } from '@/registry/categories';
import { STACKS } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { buttonClasses } from '@/components/ui/Button';
import { CategoryIcon } from '@/components/module/CategoryIcon';
import { StackIcon } from '@/components/module/StackIcon';
import { InteractiveStackHero } from '@/components/home/InteractiveStackHero';
import { PathsExplorer } from '@/features/home/PathsExplorer';
import { WhyKitsy } from '@/features/home/WhyKitsy';
import { useHeroEntrance, useScrollReveal } from '@/features/home/motion';
import { usePageTitle } from '@/lib/usePageTitle';
import { cn } from '@/lib/cn';

const STUDIOS: { to: string; title: string; body: string; icon: typeof ShieldCheck; stacks: StackId[]; output: string }[] = [
  {
    to: '/studio/starter',
    title: 'Project & Route Starter',
    body: 'Pick a framework and edit a route list. Get a setup script, a typed routeList, the router, an access guard and nav built from it.',
    icon: FolderTree,
    stacks: ['react', 'nextjs', 'vue', 'angular'],
    output: 'Setup script + router files',
  },
  {
    to: '/studio/rbac',
    title: 'RBAC Studio',
    body: 'Edit a role, resource and action matrix with inheritance, test can() with a trace, and export the engine.',
    icon: ShieldCheck,
    stacks: ['ts', 'react', 'nextjs', 'vue', 'angular', 'express', 'nestjs', 'prisma'],
    output: 'Permission engine + schema',
  },
  {
    to: '/studio/tokens',
    title: 'Token Studio',
    body: 'Stack up to four shadow layers or tune a button’s variant, radius and states, then export the tokens.',
    icon: Layers,
    stacks: ['html-css', 'react', 'vue', 'angular', 'nextjs'],
    output: 'CSS, Tailwind or components',
  },
];

const sectionHeading = 'text-2xl font-semibold tracking-[-0.025em] sm:text-[28px]';

export function HomePage() {
  usePageTitle('Production foundations you own');
  const heroRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  useHeroEntrance(heroRef);
  useScrollReveal(pageRef);

  return (
    <div ref={pageRef}>
      {/* Hero */}
      <section ref={heroRef} className="border-b border-border">
        <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-10 sm:px-6 lg:pb-14 lg:pt-14">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <h1 data-hero-item className="max-w-2xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
                Production foundations you own, across every stack.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p data-hero-item className="text-[15px] leading-7 text-muted-foreground">
                Tokens, components, route shells, Google sign-in and RBAC, written natively for each framework. Copy the files into your repo and they are yours.
              </p>
              <div data-hero-item className="mt-5 flex flex-wrap gap-2.5">
                <Link to="/studio/starter" className={buttonClasses('primary', 'md', 'h-11 px-5')}>
                  Start scaffolding
                </Link>
                <Link to="/modules" className={buttonClasses('outline', 'md', 'h-11 px-5')}>
                  Browse modules
                </Link>
              </div>
            </div>
          </div>

          <div data-hero-item className="mt-8 lg:mt-10">
            <InteractiveStackHero />
          </div>
        </div>
      </section>

      {/* Ecosystem */}
      <section aria-labelledby="ecosystem-heading" className="border-b border-border bg-surface-subtle">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
          <h2 id="ecosystem-heading" className="mb-4 text-center text-xs font-medium text-muted-foreground">
            Written natively for each stack. Pick one to filter the catalog.
          </h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {STACKS.map((s) => (
              <li key={s.id} data-reveal>
                <Link
                  to={`/modules?stack=${s.id}`}
                  className="focus-ring flex h-full flex-col items-center gap-2 rounded-lg border border-transparent px-2 py-3 text-center transition-[transform,border-color,background-color] hover:border-border hover:bg-background motion-safe:hover:-translate-y-0.5"
                >
                  <StackIcon stack={s.id} size={26} />
                  <span className="text-[13px] font-medium">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Paths */}
      <section aria-labelledby="paths-heading" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:py-20">
        <div data-reveal className="mb-8 max-w-2xl">
          <h2 id="paths-heading" className={sectionHeading}>
            Scaffolding paths
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Five steps from an empty folder to a working app shell, in the order you would build it. Each step opens the module or studio that does it.
          </p>
        </div>
        <div data-reveal>
          <PathsExplorer />
        </div>
      </section>

      {/* Why */}
      <section aria-labelledby="why-heading" className="border-y border-border">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 id="why-heading" data-reveal className={cn(sectionHeading, 'mb-8')}>
            Why Kitsy
          </h2>
          <div data-reveal>
            <WhyKitsy />
          </div>
        </div>
      </section>

      {/* Studios + coverage */}
      <section aria-labelledby="studios-heading" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:py-20">
        <div data-reveal className="mb-8 max-w-2xl">
          <h2 id="studios-heading" className={sectionHeading}>
            Configure, then copy
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Three studios turn a configuration into code for your stack. Every edit regenerates the output.</p>
        </div>
        <ul className="grid gap-4 lg:grid-cols-3">
          {STUDIOS.map((s) => (
            <li key={s.to} data-reveal>
              <Link to={s.to} className="focus-ring group flex h-full flex-col rounded-xl border border-border p-6 transition-colors hover:border-border-strong">
                <s.icon size={20} strokeWidth={1.5} aria-hidden className="text-muted-foreground" />
                <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-6 text-muted-foreground">{s.body}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="flex items-center gap-1.5" aria-label="Supported stacks">
                    {s.stacks.map((st) => (
                      <StackIcon key={st} stack={st} size={15} />
                    ))}
                  </span>
                  <span className="text-right font-mono text-[11px] text-muted-foreground">{s.output}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-14">
          <h3 id="matrix-heading" className="text-lg font-semibold tracking-[-0.015em]">
            Stack coverage
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">Modules per category and stack. A stack only appears where it belongs: no Prisma buttons, no Express modals.</p>
          <div className="scrollbar-thin mt-4 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[920px] text-sm">
              <caption className="sr-only">Number of modules for each category and stack</caption>
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th scope="col" className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                    Category
                  </th>
                  {STACKS.map((s) => (
                    <th key={s.id} scope="col" className="px-2 py-2.5 text-center text-xs font-medium text-muted-foreground">
                      <Link to={`/modules?stack=${s.id}`} className="focus-ring inline-flex flex-col items-center gap-1 rounded px-1 hover:text-foreground">
                        <StackIcon stack={s.id} size={18} />
                        {s.shortLabel}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((c) => {
                  const mods = modulesInCategory(c.id);
                  return (
                    <tr key={c.id} className="border-b border-border last:border-0">
                      <th scope="row" className="px-4 py-2.5 text-left font-medium">
                        <Link to={`/modules?category=${c.id}`} className="focus-ring inline-flex items-center gap-2 rounded hover:underline hover:underline-offset-4">
                          <CategoryIcon name={c.iconName} size={14} className="text-muted-foreground" />
                          {c.shortLabel}
                        </Link>
                      </th>
                      {STACKS.map((s) => {
                        const n = mods.filter((m) => moduleStacks(m).includes(s.id)).length;
                        return (
                          <td key={s.id} className="px-2 py-2.5 text-center font-mono text-xs tabular-nums">
                            {n ? (
                              <Link
                                to={`/modules?category=${c.id}&stack=${s.id}`}
                                className="focus-ring inline-flex h-6 min-w-6 items-center justify-center rounded px-1 text-foreground hover:bg-muted"
                                aria-label={`${n} ${c.shortLabel} modules for ${s.label}`}
                              >
                                {n}
                              </Link>
                            ) : (
                              <span className="text-muted-foreground/50" aria-label="none">
                                ·
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section aria-labelledby="closing-heading" className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6">
        <div data-reveal className="flex flex-col gap-8 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 id="closing-heading" className="text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
              Ready to skip the boilerplate?
            </h2>
            <p className="mt-3 text-[15px] leading-7 opacity-80">
              Generate the project and its routes first, then add modules one file at a time. Nothing to install from us.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/studio/starter"
              className="focus-ring inline-flex h-11 items-center rounded-md bg-primary-foreground px-5 text-sm font-medium text-primary transition-opacity hover:opacity-90"
            >
              Open the Route Starter
            </Link>
            <Link
              to="/modules"
              className="focus-ring inline-flex h-11 items-center rounded-md border border-primary-foreground/30 px-5 text-sm font-medium transition-colors hover:border-primary-foreground/70"
            >
              Explore all modules
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
