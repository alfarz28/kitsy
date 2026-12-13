export interface SearchField {
  text: string;
  weight: number;
}

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

/** Characters of `needle` appear in order inside `hay`; returns a compactness score or 0. */
function subsequenceScore(needle: string, hay: string): number {
  let hi = 0;
  let first = -1;
  let last = -1;
  for (const ch of needle) {
    const found = hay.indexOf(ch, hi);
    if (found === -1) return 0;
    if (first === -1) first = found;
    last = found;
    hi = found + 1;
  }
  const span = last - first + 1;
  return needle.length / span;
}

/**
 * Scores one query against weighted fields. Every whitespace-separated term must match
 * some field (AND semantics); exact word starts outrank substrings, which outrank fuzzy subsequences.
 */
export function scoreFields(query: string, fields: SearchField[]): number {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 1;
  const prepared = fields.map((f) => ({ text: normalize(f.text), weight: f.weight }));
  let total = 0;
  for (const term of terms) {
    let best = 0;
    for (const field of prepared) {
      const idx = field.text.indexOf(term);
      let s = 0;
      if (field.text === term) s = 10;
      else if (idx === 0) s = 7;
      else if (idx > 0 && /[\s\-_/.(]/.test(field.text[idx - 1])) s = 6;
      else if (idx > 0) s = 4;
      else if (term.length >= 3) s = subsequenceScore(term, field.text) * 2;
      best = Math.max(best, s * field.weight);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export function rankItems<T>(items: T[], query: string, fields: (item: T) => SearchField[]): T[] {
  if (!query.trim()) return items;
  return items
    .map((item, index) => ({ item, index, score: scoreFields(query, fields(item)) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.item);
}
