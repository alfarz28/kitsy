export type StackId =
  | 'react'
  | 'nextjs'
  | 'vue'
  | 'angular'
  | 'html-css'
  | 'js'
  | 'ts'
  | 'express'
  | 'nestjs'
  | 'prisma';

export type CategoryId = 'tokens' | 'components' | 'layouts' | 'pages' | 'rbac' | 'utilities';

export type CodeLanguage =
  | 'tsx'
  | 'ts'
  | 'jsx'
  | 'js'
  | 'html'
  | 'css'
  | 'scss'
  | 'vue'
  | 'prisma'
  | 'bash'
  | 'json';

export interface StackMeta {
  id: StackId;
  label: string;
  shortLabel: string;
  group: 'frontend' | 'core' | 'backend';
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  /** Lucide icon key, resolved in components/module/CategoryIcon.tsx */
  iconName: string;
  order: number;
}

export interface CodeFile {
  /** Display path, e.g. "permissions.guard.ts" or "app/(auth)/login/page.tsx" */
  filename: string;
  language: CodeLanguage;
  code: string;
}

export interface FrameworkSnippet {
  stack: StackId;
  /** Omitted or [] means zero dependencies. */
  dependencies?: string[];
  installCmd?: string;
  notes?: string;
  files: CodeFile[];
}

export type PreviewControl =
  | {
      type: 'select' | 'segmented';
      key: string;
      label: string;
      defaultValue: string;
      options: { label: string; value: string }[];
    }
  | {
      type: 'boolean';
      key: string;
      label: string;
      defaultValue: boolean;
    };

export type PreviewValues = Record<string, string | boolean>;

export interface PreviewProps {
  values: PreviewValues;
  theme: 'light' | 'dark';
}

export interface ModuleDefinition {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: CategoryId;
  tags: string[];
  featured?: boolean;
  /** Appears in the /templates gallery. */
  isTemplate?: boolean;
  defaultViewport?: 'desktop' | 'tablet' | 'mobile';
  /** True for UI, layouts and pages; false for pure logic sandboxes. */
  supportsViewportSwitch?: boolean;
  controls: PreviewControl[];
  snippets: FrameworkSnippet[];
  relatedSlugs?: string[];
}
