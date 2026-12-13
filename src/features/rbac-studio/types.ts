export interface RbacRole {
  id: string;
  /** Parent role whose permissions this role inherits. */
  inheritsFrom?: string | null;
}

export interface RbacConfig {
  name: string;
  roles: RbacRole[];
  resources: string[];
  actions: string[];
  /** grants[role][resource] = directly granted actions (inherited ones are not stored here). */
  grants: Record<string, Record<string, string[]>>;
}

export type RbacStackId = 'ts' | 'react' | 'nextjs' | 'vue' | 'angular' | 'express' | 'nestjs' | 'prisma';

export const RBAC_STACKS: RbacStackId[] = ['ts', 'react', 'nextjs', 'vue', 'angular', 'express', 'nestjs', 'prisma'];

export interface EvaluationResult {
  allowed: boolean;
  /** Role that holds the grant (equal to the queried role for direct grants). */
  grantedBy: string | null;
  /** Inheritance chain from the queried role up to grantedBy (or the full chain when denied). */
  path: string[];
  trace: string;
}

export interface EffectiveCell {
  granted: boolean;
  direct: boolean;
  /** Ancestor role providing the permission when not direct. */
  inheritedFrom: string | null;
}
