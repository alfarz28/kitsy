import { Prism, type PrismTheme } from 'prism-react-renderer';
import type { CodeLanguage } from '@/registry/types';

let registered = false;

/** Registers the extra grammars Kitsy needs on top of the prism-react-renderer bundle. */
export function ensureGrammars(): void {
  if (registered) return;
  registered = true;
  const langs = Prism.languages;

  langs.prisma = {
    comment: { pattern: /\/\/.*/, greedy: true },
    string: { pattern: /"(?:\\.|[^"\\])*"/, greedy: true },
    'class-name': {
      pattern: /(\b(?:model|enum|type|view)\s+)\w+/,
      lookbehind: true,
    },
    keyword: /\b(?:model|enum|datasource|generator|type|view)\b/,
    attribute: { pattern: /@@?[\w.]+/, alias: 'function' },
    builtin: /\b(?:String|Int|BigInt|Float|Decimal|Boolean|DateTime|Json|Bytes|Unsupported)\b/,
    boolean: /\b(?:true|false)\b/,
    function: /\b\w+(?=\()/,
    number: /\b\d+(?:\.\d+)?\b/,
    operator: /[?!=]/,
    punctuation: /[{}[\](),.:]/,
  };

  langs.bash = {
    comment: { pattern: /(^|\s)#.*/, lookbehind: true, greedy: true },
    string: { pattern: /(["'])(?:\\.|(?!\1)[^\\])*\1/, greedy: true },
    function: /\b(?:npm|npx|pnpm|yarn|bun|node|git|cd|mkdir)\b/,
    parameter: { pattern: /(^|\s)--?[\w-]+/, lookbehind: true, alias: 'keyword' },
    operator: /&&|\|\||[|;>]/,
  };

  // Sass: CSS plus // comments, $variables, @mixin/@include/@function/@each, placeholders and interpolation.
  langs.scss = langs.extend('css', {
    comment: { pattern: /(^|[^\\])(?:\/\*[\s\S]*?\*\/|\/\/.*)/, lookbehind: true, greedy: true },
    atrule: {
      pattern: /@[\w-](?:\([^()]+\)|[^()\s]|\s+(?!\s))*?(?=\s+[{;]|[{;])/,
      inside: { rule: /@[\w-]+/, variable: /\$[\w-]+/, punctuation: /[():,]/ },
    },
  });
  langs.insertBefore('scss', 'property', {
    variable: { pattern: /\$[\w-]+|#\{\$[\w-]+\}/, alias: 'constant' },
    placeholder: { pattern: /%[\w-]+/, alias: 'selector' },
  });
  langs.insertBefore('scss', 'function', {
    keyword: /\b(?:if|else|each|for|in|from|through|to|return|default|global)\b/,
  });

  const ts = langs.typescript;
  langs.vue = langs.extend('markup', {});
  langs.insertBefore('vue', 'tag', {
    script: {
      pattern: /(<script\b[^>]*>)[\s\S]*?(?=<\/script>)/i,
      lookbehind: true,
      greedy: true,
      inside: ts,
    },
    style: {
      pattern: /(<style\b[^>]*>)[\s\S]*?(?=<\/style>)/i,
      lookbehind: true,
      greedy: true,
      inside: langs.css,
    },
    interpolation: {
      pattern: /\{\{[\s\S]*?\}\}/,
      inside: { punctuation: /^\{\{|\}\}$/, rest: ts },
    },
  });
}

const PRISM_LANGUAGE: Record<CodeLanguage, string> = {
  tsx: 'tsx',
  ts: 'typescript',
  jsx: 'jsx',
  js: 'javascript',
  html: 'markup',
  css: 'css',
  scss: 'scss',
  vue: 'vue',
  prisma: 'prisma',
  bash: 'bash',
  json: 'json',
};

export function prismLanguage(lang: CodeLanguage): string {
  ensureGrammars();
  return PRISM_LANGUAGE[lang];
}

/**
 * One theme for both modes: colors resolve through CSS variables declared in index.css,
 * so the code viewer follows the app theme (and preview scopes) without re-rendering.
 */
export const codeTheme: PrismTheme = {
  plain: { color: 'var(--fg)', backgroundColor: 'transparent' },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--tok-comment)', fontStyle: 'italic' } },
    { types: ['punctuation', 'operator'], style: { color: 'var(--tok-punct)' } },
    { types: ['keyword', 'atrule', 'important', 'rule', 'parameter'], style: { color: 'var(--tok-keyword)' } },
    { types: ['string', 'char', 'attr-value', 'regex', 'url', 'template-string', 'inserted'], style: { color: 'var(--tok-string)' } },
    { types: ['function', 'method', 'selector'], style: { color: 'var(--tok-function)' } },
    { types: ['number', 'boolean', 'constant', 'symbol', 'unit'], style: { color: 'var(--tok-number)' } },
    { types: ['tag', 'deleted'], style: { color: 'var(--tok-tag)' } },
    { types: ['attr-name', 'property'], style: { color: 'var(--tok-attr)' } },
    { types: ['class-name', 'builtin', 'maybe-class-name', 'namespace'], style: { color: 'var(--tok-type)' } },
  ],
};
