import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy } from './shared';

export function generateTs(config: RbacConfig): CodeFile[] {
  return [{ filename: 'rbac.ts', language: 'ts', code: corePolicy(config) }];
}
