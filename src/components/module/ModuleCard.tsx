import { Link } from 'react-router-dom';
import type { ModuleDefinition } from '@/registry/types';
import { getCategory } from '@/registry/categories';
import { moduleStacks } from '@/registry';
import { StackIcon } from './StackIcon';
import { getStack } from '@/registry/stacks';
import { CategoryIcon } from './CategoryIcon';

export function ModuleCard({ module }: { module: ModuleDefinition }) {
  const category = getCategory(module.category);
  const stacks = moduleStacks(module);
  return (
    <Link
      to={`/modules/${module.slug}`}
      className="focus-ring group flex h-full flex-col rounded-lg border border-border bg-background p-4 transition-colors hover:border-border-strong hover:bg-surface-subtle"
    >
      <div className="mb-3 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
        <CategoryIcon name={category.iconName} size={12} />
        {category.shortLabel}
      </div>
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">{module.title}</h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-5 text-muted-foreground">{module.summary}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1" aria-label={`Stacks: ${stacks.map((s) => getStack(s).label).join(', ')}`}>
        {stacks.map((s) => (
          <span key={s} className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
            <StackIcon stack={s} size={12} />
            {getStack(s).shortLabel}
          </span>
        ))}
      </div>
    </Link>
  );
}
