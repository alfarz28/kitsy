import type { StackId, StackMeta } from './types';

export const STACKS: StackMeta[] = [
  { id: 'react', label: 'React', shortLabel: 'React', group: 'frontend' },
  { id: 'nextjs', label: 'Next.js', shortLabel: 'Next', group: 'frontend' },
  { id: 'vue', label: 'Vue 3', shortLabel: 'Vue', group: 'frontend' },
  { id: 'angular', label: 'Angular', shortLabel: 'NG', group: 'frontend' },
  { id: 'html-css', label: 'HTML / CSS', shortLabel: 'HTML', group: 'frontend' },
  { id: 'js', label: 'Plain JS', shortLabel: 'JS', group: 'core' },
  { id: 'ts', label: 'Plain TS', shortLabel: 'TS', group: 'core' },
  { id: 'express', label: 'Express', shortLabel: 'Express', group: 'backend' },
  { id: 'nestjs', label: 'NestJS', shortLabel: 'Nest', group: 'backend' },
  { id: 'prisma', label: 'Prisma', shortLabel: 'Prisma', group: 'backend' },
];

export const STACK_IDS = STACKS.map((s) => s.id);

const BY_ID = new Map(STACKS.map((s) => [s.id, s]));

export function getStack(id: StackId): StackMeta {
  const meta = BY_ID.get(id);
  if (!meta) throw new Error(`Unknown stack: ${id}`);
  return meta;
}

export function isStackId(value: unknown): value is StackId {
  return typeof value === 'string' && BY_ID.has(value as StackId);
}
