import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, header } from './shared';

export function generateReact(config: RbacConfig): CodeFile[] {
  const code = `${header(config)}
import { createContext, useContext, useMemo, type ReactNode } from 'react';

${corePolicy(config, { header: false })}
interface RbacContextValue {
  role: Role;
  can: (action: Action, resource: Resource) => boolean;
}

const RbacContext = createContext<RbacContextValue | null>(null);

export function RbacProvider({ role, children }: { role: Role; children: ReactNode }) {
  const value = useMemo<RbacContextValue>(() => ({ role, can: (action, resource) => can(role, action, resource) }), [role]);
  return <RbacContext.Provider value={value}>{children}</RbacContext.Provider>;
}

export function useRbac(): RbacContextValue {
  const ctx = useContext(RbacContext);
  if (!ctx) throw new Error('useRbac() must be called inside <RbacProvider>');
  return ctx;
}

export function usePermission(action: Action, resource: Resource): boolean {
  return useRbac().can(action, resource);
}

interface CanProps {
  action: Action;
  resource: Resource;
  /** Rendered when the current role lacks the permission. */
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ action, resource, fallback = null, children }: CanProps) {
  return <>{usePermission(action, resource) ? children : fallback}</>;
}
`;
  return [{ filename: 'rbac.tsx', language: 'tsx', code }];
}
