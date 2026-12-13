import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { isStackId } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { readStorage, writeStorage } from '@/lib/storage';

const STORAGE_KEY = 'kitsy:preferred-stack';

interface StackPreferenceValue {
  preferredStack: StackId;
  setPreferredStack: (stack: StackId) => void;
}

const StackPreferenceContext = createContext<StackPreferenceValue | null>(null);

export function StackPreferenceProvider({ children }: { children: ReactNode }) {
  const [preferredStack, setState] = useState<StackId>(() => {
    const stored = readStorage(STORAGE_KEY);
    return isStackId(stored) ? stored : 'react';
  });

  const setPreferredStack = useCallback((stack: StackId) => {
    setState(stack);
    writeStorage(STORAGE_KEY, stack);
  }, []);

  const value = useMemo(() => ({ preferredStack, setPreferredStack }), [preferredStack, setPreferredStack]);
  return <StackPreferenceContext.Provider value={value}>{children}</StackPreferenceContext.Provider>;
}

export function useStackPreference(): StackPreferenceValue {
  const ctx = useContext(StackPreferenceContext);
  if (!ctx) throw new Error('useStackPreference must be used inside <StackPreferenceProvider>');
  return ctx;
}
