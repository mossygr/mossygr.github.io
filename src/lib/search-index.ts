import { render } from 'astro:content';
import { sections } from '../config/site';
import type { Doc } from './content';
import type { SearchItem } from './search';

export async function searchItem(doc: Doc): Promise<SearchItem> {
  const { headings } = await render(doc.entry);
  const parts: SearchItem['parts'] = [['', '', '']];
  let fenced = false;
  let next = 0;
  for (const line of (doc.entry.body ?? '').split('\n')) {
    if (/^\s*(?:>\s*)*```/.test(line)) { fenced = !fenced; continue; }
    if (!fenced && /^(?:>\s*)*#{1,6}\s/.test(line)) {
      const heading = headings[next++];
      parts.push([heading?.slug ?? '', heading?.text ?? '', '']);
      continue;
    }
    parts.at(-1)![2] += (fenced ? line : plain(line)) + '\n';
  }
  if (next !== headings.length) throw new Error(`${doc.entry.id}: ${next} headings in the text but ${headings.length} on the page.`);
  return {
    href: doc.href,
    title: doc.data.title,
    name: doc.name,
    key: doc.key,
    section: doc.data.section,
    sectionName: sections[doc.data.section][doc.lang].name,
    description: doc.data.description,
    topics: [...doc.topics, ...(doc.data.lab?.tools ?? [])],
    parts: parts.map(([id, heading, text]) => [id, heading, text.replace(/\s+/g, ' ').trim()]),
  };
}

/** Markdown to plain words. */
const plain = (line: string) =>
  line
    .replace(/^import .*$/, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s*(?:>\s*)+/, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/, '')
    .replace(/\\([{}\\])/g, '$1')
    .replace(/[*`|]+/g, ' ');
