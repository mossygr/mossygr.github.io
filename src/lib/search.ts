/** Search that ignores accents, case and most Greek endings. Shared by the console, the build and the tests. */

export interface SearchItem {
  href: string;
  title: string;
  name: string;
  key: string;
  section: string;
  sectionName: string;
  description: string;
  topics: string[];
  /** Anchor, heading and plain text of every part of the article. */
  parts: [id: string, heading: string, text: string][];
}
export interface SearchHit {
  item: SearchItem;
  href: string;
  heading: string;
  excerpt: { text: string; hit: boolean }[];
}

export const fold = (value: string) => value.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/ς/g, 'σ');
/** Like fold, but every character keeps its position, so a match can be marked in the original. */
const foldInPlace = (value: string) => [...value].map((char) => { const plain = fold(char); return plain.length === char.length ? plain : char; }).join('');

const words = (query: string) => fold(query).split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
/** "καλώδια" should also find "καλωδίωση": long Greek words match without their ending. */
const stem = (word: string) => (/^[α-ω]{5,}$/.test(word) ? word.slice(0, word.length > 6 ? -2 : -1) : word);
const isWordChar = (char: string | undefined) => char !== undefined && /[\p{L}\p{N}]/u.test(char);

/** Position of a word that starts with the given letters, or -1. */
function find(text: string, start: string) {
  for (let at = text.indexOf(start); at >= 0; at = text.indexOf(start, at + 1)) {
    if (!isWordChar(text[at - 1])) return at;
  }
  return -1;
}
const score = (text: string, word: string, full: number) => (find(text, word) >= 0 ? full : find(text, stem(word)) >= 0 ? full * 0.6 : 0);

export function search(items: SearchItem[], query: string, limit = 12): SearchHit[] {
  const terms = words(query);
  if (!terms.length) return [];
  const hits: { hit: SearchHit; rank: number }[] = [];
  for (const item of items) {
    const title = fold(`${item.title} ${item.name}`);
    const about = fold(`${item.topics.join(' ')} ${item.key.replaceAll('-', ' ')} ${item.sectionName} ${item.description}`);
    const parts = item.parts.map(([id, heading, text]) => ({ id, heading, text, headingFold: fold(heading), textFold: foldInPlace(text) }));
    let rank = 0;
    let everyTerm = true;
    let best = { value: 0, part: undefined as (typeof parts)[number] | undefined };
    const perPart = parts.map(() => 0);
    for (const term of terms) {
      let found = score(title, term, 10) + score(about, term, 6);
      parts.forEach((part, index) => {
        const value = score(part.headingFold, term, 4) + score(part.textFold, term, 1);
        perPart[index] += value;
        found += Math.min(value, 5) / parts.length + (value ? 1 : 0) / 4;
      });
      if (!found) { everyTerm = false; break; }
      rank += found;
    }
    if (!everyTerm) continue;
    perPart.forEach((value, index) => { if (value > best.value) best = { value, part: parts[index] }; });
    const part = best.part;
    hits.push({
      rank,
      hit: {
        item,
        href: part?.id ? `${item.href}#${encodeURIComponent(part.id)}` : item.href,
        heading: part?.id ? part.heading : '',
        excerpt: part?.text ? excerpt(part.text, part.textFold, terms) : [{ text: item.description, hit: false }],
      },
    });
  }
  return hits.sort((a, b) => b.rank - a.rank).slice(0, limit).map(({ hit }) => hit);
}

/** About 160 characters around the first match, with every match marked. */
function excerpt(text: string, folded: string, terms: string[]) {
  const starts = terms.flatMap((term) => [find(folded, term), find(folded, stem(term))]).filter((at) => at >= 0);
  const first = starts.length ? Math.min(...starts) : 0;
  let from = Math.max(0, first - 50);
  if (from) from = text.indexOf(' ', from) + 1;
  let to = Math.min(text.length, from + 160);
  if (to < text.length) to = Math.max(text.lastIndexOf(' ', to), first + 1);

  const pieces: { text: string; hit: boolean }[] = from ? [{ text: '… ', hit: false }] : [];
  let at = from;
  while (at < to) {
    let next = to;
    let length = 0;
    for (const term of terms) {
      for (const start of [term, stem(term)]) {
        const offset = find(folded.slice(at, to), start);
        if (offset >= 0 && at + offset < next && !isWordChar(folded[at + offset - 1])) { next = at + offset; length = start.length; break; }
      }
    }
    if (next > at) pieces.push({ text: text.slice(at, next), hit: false });
    if (!length) break;
    pieces.push({ text: text.slice(next, next + length), hit: true });
    at = next + length;
  }
  if (to < text.length) pieces.push({ text: ' …', hit: false });
  return pieces;
}
