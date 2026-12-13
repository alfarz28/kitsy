import type { CodeFile, CodeLanguage, FrameworkSnippet, StackId } from './types';

/**
 * Snippet sources live as real files under src/registry/snippets/<slug>/<stack>/<path>.
 * They are imported as raw strings, so the code shown in the viewer is byte-for-byte the file on disk
 * and never needs template-literal escaping.
 */
const RAW_FILES = import.meta.glob('./snippets/**/*', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const EXTENSION_LANGUAGE: Record<string, CodeLanguage> = {
  tsx: 'tsx',
  ts: 'ts',
  mts: 'ts',
  jsx: 'jsx',
  js: 'js',
  mjs: 'js',
  html: 'html',
  css: 'css',
  scss: 'scss',
  vue: 'vue',
  prisma: 'prisma',
  sh: 'bash',
  json: 'json',
  example: 'bash',
};

export function languageFromFilename(filename: string): CodeLanguage {
  const ext = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
  return EXTENSION_LANGUAGE[ext] ?? 'ts';
}

export function listSnippetFiles(slug: string, stack: StackId, order: string[] = []): CodeFile[] {
  const prefix = `./snippets/${slug}/${stack}/`;
  const files = Object.keys(RAW_FILES)
    .filter((key) => key.startsWith(prefix))
    .map((key) => {
      const filename = key.slice(prefix.length);
      return { filename, language: languageFromFilename(filename), code: RAW_FILES[key].replace(/\r\n/g, '\n').trimEnd() };
    });
  const rank = (name: string) => {
    const i = order.indexOf(name);
    return i === -1 ? order.length : i;
  };
  return files.sort((a, b) => rank(a.filename) - rank(b.filename) || a.filename.localeCompare(b.filename));
}

export interface SnippetOptions {
  dependencies?: string[];
  installCmd?: string;
  notes?: string;
  /** Files to list first, in this order. Remaining files follow alphabetically. */
  order?: string[];
}

/** Builds a FrameworkSnippet from the files on disk for a module + stack. */
export function snippet(slug: string, stack: StackId, options: SnippetOptions = {}): FrameworkSnippet {
  const { order, ...meta } = options;
  const installCmd =
    meta.installCmd ?? (meta.dependencies && meta.dependencies.length ? `npm install ${meta.dependencies.join(' ')}` : undefined);
  return { stack, ...meta, installCmd, files: listSnippetFiles(slug, stack, order) };
}
