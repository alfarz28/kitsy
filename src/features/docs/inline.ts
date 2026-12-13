export type InlineToken =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'link'; value: string; href: string };

const PATTERN = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Tokenize the tiny inline syntax used in doc text. */
export function parseInline(text: string): InlineToken[] {
  const out: InlineToken[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'text', value: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: 'bold', value: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'code', value: m[2] });
    else out.push({ kind: 'link', value: m[3], href: m[4] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
  return out;
}

/** Plain text, for headings in the TOC and for search. */
export function stripInline(text: string): string {
  return parseInline(text)
    .map((t) => t.value)
    .join('');
}
