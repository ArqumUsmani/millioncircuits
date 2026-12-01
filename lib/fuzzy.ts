import { partKey, products, type Product } from "@/data/catalogue";

/**
 * Part-number match score (higher is better, null = no match). Case and
 * punctuation are ignored, so "c9300 48p" finds C9300-48P.
 *   exact 1000 · prefix 800 · substring 600 · in-order letters 300 − gaps
 * Titles and brands match on whole words as a fallback (200).
 */
export function scorePart(query: string, p: Product): number | null {
  const q = partKey(query);
  if (!q) return null;
  const k = partKey(p.part);
  if (k === q) return 1000;
  if (k.startsWith(q)) return 800 - (k.length - q.length);
  const at = k.indexOf(q);
  if (at >= 0) return 600 - at;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = `${p.brand} ${p.title} ${p.specs.join(" ")}`.toLowerCase();
  if (words.length && words.every((w) => hay.includes(w))) return 200;
  if (q.length < 3) return null;
  let from = 0;
  let last = -1;
  let gaps = 0;
  for (const ch of q) {
    const i = k.indexOf(ch, from);
    if (i < 0) return null;
    if (last >= 0) gaps += i - last - 1;
    last = i;
    from = i + 1;
  }
  const s = 300 - gaps * 8;
  return s > 120 ? s : null;
}

export function searchParts(query: string, limit = 8) {
  return products
    .map((p) => ({ p, s: scorePart(query, p) }))
    .filter((r): r is { p: Product; s: number } => r.s !== null)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
}

export const isExact = (query: string) => products.some((p) => partKey(p.part) === partKey(query));
