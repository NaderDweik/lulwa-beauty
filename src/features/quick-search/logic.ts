// Quick search: one index of services, stylists and looks, and a matcher that ignores case, accents, harakat and
// the alef, hamza and taa marbuta spellings. Pure: no DOM.
import { content, lookbook, serviceIds, services, type Lang } from '../../site/content';

export type SearchKind = 'service' | 'stylist' | 'look';
export interface SearchItem {
  kind: SearchKind;
  label: string;
  sub: string;
  /** Where the result goes: the real booking step, or the look itself in the home page look book. Always a hash route. */
  href: string;
  /** Folded label, for ranking, and folded label plus subtitle, for matching. */
  key: string;
  hay: string;
}

/**
 * Folds text for matching: lower case, Latin accents removed, Arabic harakat and tatweel removed, every alef
 * (أ إ آ ٱ) written as bare alef, hamza on a letter dropped, taa marbuta and alef maqsura folded to ha and ya.
 */
export function fold(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .replace(/ء/g, '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const item = (kind: SearchKind, label: string, sub: string, href: string): SearchItem => ({
  kind,
  label,
  sub,
  href,
  key: fold(label),
  hay: fold(`${label} ${sub}`),
});

/** Every searchable thing, in the language of the page. Each result links to a route the site already has. */
export function buildIndex(lang: Lang): SearchItem[] {
  const t = content[lang];
  const out: SearchItem[] = [];
  for (const id of serviceIds) {
    out.push(item('service', t.svc[id].name, t.cats[services[id].cat].name, `#/book?add=${id}`));
  }
  for (const m of t.team.list) {
    out.push(item('stylist', m.name, m.role, `#/book?stylist=${m.id}`));
  }
  for (const l of lookbook) {
    const sub = l.cat === 'bridal' ? t.home.lookBridal : t.cats[l.cat].name;
    out.push(item('look', t.home.looks[l.kind], sub, `#/?look=${l.kind}`));
  }
  return out;
}

/**
 * Items where every word typed is found in the item. Items whose label starts with the first word come first,
 * then labels that contain it, then the rest. Order inside a rank follows the index.
 */
export function search(query: string, index: SearchItem[], limit = 12): SearchItem[] {
  const tokens = fold(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return [];
  const first = tokens[0];
  const hits: { it: SearchItem; rank: number; i: number }[] = [];
  index.forEach((it, i) => {
    if (!tokens.every((w) => it.hay.includes(w))) return;
    const rank = it.key.startsWith(first) ? 0 : it.key.includes(first) ? 1 : 2;
    hits.push({ it, rank, i });
  });
  hits.sort((a, b) => a.rank - b.rank || a.i - b.i);
  return hits.slice(0, limit).map((h) => h.it);
}
