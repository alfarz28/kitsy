import { useMemo } from 'react';
import { CodePanel } from '@/components/module/CodePanel';
import { generateRbacSnippets } from './generators';
import type { RbacConfig } from './types';

export function RbacCodeOutput({ config }: { config: RbacConfig }) {
  const snippets = useMemo(() => generateRbacSnippets(config), [config]);
  return <CodePanel snippets={snippets} idPrefix="rbac-code" />;
}
