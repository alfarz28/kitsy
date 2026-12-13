import type { CodeFile, FrameworkSnippet } from '@/registry/types';
import type { RbacConfig, RbacStackId } from '../types';
import { normalizeConfig } from '../evaluator';
import { generateTs } from './ts';
import { generateReact } from './react';
import { generateNext } from './nextjs';
import { generateVue } from './vue';
import { generateAngular } from './angular';
import { generateExpress } from './express';
import { generateNest } from './nestjs';
import { generatePrisma } from './prisma';

const GENERATORS: Record<RbacStackId, (config: RbacConfig) => CodeFile[]> = {
  ts: generateTs,
  react: generateReact,
  nextjs: generateNext,
  vue: generateVue,
  angular: generateAngular,
  express: generateExpress,
  nestjs: generateNest,
  prisma: generatePrisma,
};

const META: Record<RbacStackId, Omit<FrameworkSnippet, 'stack' | 'files'>> = {
  ts: { notes: 'Drop into src/lib/rbac.ts. Works in browsers, Node, Deno and edge runtimes.' },
  react: { notes: 'Wrap your app in <RbacProvider role={session.role}> and gate UI with <Can>.' },
  nextjs: { dependencies: ['jose', 'server-only'], installCmd: 'npm install jose server-only', notes: 'Set AUTH_SECRET; your sign-in route must issue a signed "session" JWT with a role claim.' },
  vue: { notes: 'Register with app.use(rbacPlugin()) in main.ts, then setRole() after sign-in.' },
  angular: { notes: 'Standalone, signal-based. Import HasPermissionDirective where you use *hasPermission.' },
  express: { dependencies: ['express'], installCmd: 'npm install express && npm install -D @types/express', notes: 'Mount after the middleware that sets req.user.' },
  nestjs: { notes: 'Register PermissionsGuard as APP_GUARD after your authentication guard.' },
  prisma: { dependencies: ['@prisma/client'], installCmd: 'npm install @prisma/client && npm install -D prisma tsx', notes: 'Run npx prisma migrate dev, then npx tsx prisma/seed-rbac.ts.' },
};

export function generateRbacFiles(config: RbacConfig, stack: RbacStackId): CodeFile[] {
  return GENERATORS[stack](normalizeConfig(config));
}

export function generateRbacSnippets(config: RbacConfig): FrameworkSnippet[] {
  const normalized = normalizeConfig(config);
  return (Object.keys(GENERATORS) as RbacStackId[]).map((stack) => ({ stack, ...META[stack], files: GENERATORS[stack](normalized) }));
}
