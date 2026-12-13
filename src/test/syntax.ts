import ts from 'typescript';
import type { CodeFile } from '@/registry/types';

/** Syntax-only check: catches unbalanced braces, bad JSX, stray tokens. */
export function syntaxErrors(file: CodeFile): string[] {
  let source = file.code;
  let fileName = file.filename;
  if (file.language === 'vue') {
    const match = /<script[^>]*>([\s\S]*?)<\/script>/.exec(source);
    if (!match) return [];
    source = match[1];
    fileName = `${file.filename}.ts`;
  } else if (!['ts', 'tsx', 'js', 'jsx'].includes(file.language)) {
    return [];
  }
  const out = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      experimentalDecorators: true,
      allowJs: true,
    },
  });
  return (out.diagnostics ?? []).map((d) => `${file.filename}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}
