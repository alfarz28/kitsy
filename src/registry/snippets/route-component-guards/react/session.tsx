import { createContext, useContext, type ReactNode } from 'react';
import type { Role } from './rbac';

export interface SessionValue {
  status: 'loading' | 'authenticated' | 'anonymous';
  role: Role | null;
}

const SessionContext = createContext<SessionValue>({ status: 'loading', role: null });

export function SessionProvider({ value, children }: { value: SessionValue; children: ReactNode }) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
