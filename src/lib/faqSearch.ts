import type { FaqCategory, FaqItem } from '../data/faq';

/** Small words that don't help find an answer ("how do I…", "where is my…"). */
const STOP_WORDS = new Set(
  'a an and am are can do does for how i in is it me my of on or the to was what when where why will with you your'.split(' '),
);

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** "transfers" finds "transfer", "fees" finds "fee". */
const stem = (word: string): string => (word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word);

/**
 * Plain-language search: every meaningful word must appear somewhere in the
 * question, answer, keywords or category name.
 */
export function searchFaq(items: FaqItem[], categories: FaqCategory[], query: string): FaqItem[] {
  const q = normalize(query);
  if (!q) return items;
  const words = q.split(' ').filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  const terms = (words.length > 0 ? words : [q]).map(stem);
  const titles = new Map(categories.map((c) => [c.id, c.title]));

  return items.filter((item) => {
    const haystack = normalize(
      [item.question, item.answer, ...(item.keywords ?? []), titles.get(item.categoryId) ?? ''].join(' '),
    );
    return terms.every((term) => haystack.includes(term));
  });
}
