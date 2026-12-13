import type { CodeFile, FrameworkSnippet } from '@/registry/types';
import type { StarterConfig, StarterFramework } from '../types';
import { makeCtx, type Ctx } from './shared';
import { generateReact } from './react';
import { generateNext } from './nextjs';
import { generateVue } from './vue';
import { generateAngular } from './angular';

const GENERATORS: Record<StarterFramework, (ctx: Ctx) => CodeFile[]> = {
  react: generateReact,
  nextjs: generateNext,
  vue: generateVue,
  angular: generateAngular,
};

/** Deterministic: the same config always yields byte-identical files in the same order. */
export function generateStarterFiles(config: StarterConfig): CodeFile[] {
  return GENERATORS[config.options.framework](makeCtx(config));
}

const DEPENDENCIES: Record<StarterFramework, string[]> = {
  react: ['react-router'],
  nextjs: [],
  vue: ['vue-router'],
  angular: [],
};

function notes(config: StarterConfig): string {
  const { framework, lazy, authGuard, typescript } = config.options;
  const parts = ['Run 01-setup.sh, then copy the remaining files into the new project.'];
  if (framework === 'nextjs') {
    parts.push('Next.js splits code per route already, so the lazy toggle has no effect.');
    if (authGuard) parts.push('The guard lives in src/proxy (Next.js 16 naming; on 15 rename it to middleware).');
  }
  if (framework === 'angular' && !typescript) parts.push('Angular projects are TypeScript only, so files stay .ts.');
  if (framework === 'angular' && lazy) parts.push('Pages load with loadComponent.');
  return parts.join(' ');
}

export function generateStarterSnippet(config: StarterConfig): FrameworkSnippet {
  const deps = DEPENDENCIES[config.options.framework];
  return {
    stack: config.options.framework,
    dependencies: deps,
    installCmd: deps.length ? `npm install ${deps.join(' ')}` : undefined,
    notes: notes(config),
    files: generateStarterFiles(config),
  };
}

export interface TreeNode {
  name: string;
  path: string;
  children: TreeNode[];
}

/** Folder tree of the generated files (folders first, then files, each alphabetical). */
export function fileTree(files: CodeFile[]): TreeNode {
  const root: TreeNode = { name: '', path: '', children: [] };
  for (const f of files) {
    let node = root;
    const parts = f.filename.split('/');
    parts.forEach((part, i) => {
      const path = parts.slice(0, i + 1).join('/');
      let child = node.children.find((c) => c.name === part);
      if (!child) node.children.push((child = { name: part, path, children: [] }));
      node = child;
    });
  }
  const sort = (n: TreeNode) => {
    n.children.sort((a, b) => Number(b.children.length > 0) - Number(a.children.length > 0) || a.name.localeCompare(b.name));
    n.children.forEach(sort);
  };
  sort(root);
  return root;
}
