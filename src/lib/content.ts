import { getCollection, type CollectionEntry } from 'astro:content';
import { prefix, sectionKeys, text, type Language, type Section } from '../config/site';

type Entry = CollectionEntry<'docs'>;

export interface Doc {
  entry: Entry;
  data: Entry['data'];
  /** File name without language and extension; the same in both languages. */
  key: string;
  lang: Language;
  href: string;
  /** Short name for the chip, menus and links to neighbours. */
  name: string;
  topics: string[];
  minutes: number;
}

let cache: Promise<Doc[]> | undefined;
/** Every published article, newest first. */
export const allDocs = () => (import.meta.env.DEV ? load() : (cache ??= load()));

async function load(): Promise<Doc[]> {
  const entries = await getCollection('docs', ({ data }) => import.meta.env.DEV || !data.draft);
  const addresses = new Map<string, string>();
  const docs = entries.map((entry): Doc => {
    const [lang, key] = entry.id.split('/') as [Language, string];
    const { data } = entry;
    const href = data.permalink ?? `${prefix(lang)}posts/${key}/`;
    const address = decodeURI(href);
    if (address.startsWith('/en/') !== (lang === 'en')) {
      throw new Error(`${entry.id}: the permalink ${address} does not match the language folder.`);
    }
    if (addresses.has(address)) {
      throw new Error(`${entry.id} and ${addresses.get(address)} share the address ${address}.`);
    }
    addresses.set(address, entry.id);
    const topics = data.lab ? [data.lab.platform, data.lab.topic, ...data.tags] : data.tags;
    return { entry, data, key, lang, href, name: data.short ?? data.title, topics, minutes: minutes(entry.body ?? '') };
  });
  return docs.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.key.localeCompare(b.key));
}

function minutes(body: string) {
  const prose = body.replace(/^```[\s\S]*?^```/gm, ' ').replace(/^import .*$/gm, ' ').replace(/<[^>]+>/g, ' ');
  return Math.max(1, Math.round((prose.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 200));
}

export const inLanguage = (docs: Doc[], lang: Language) => docs.filter((doc) => doc.lang === lang);
export const inSection = (docs: Doc[], section: Section) => docs.filter((doc) => doc.data.section === section);
export const translation = (doc: Doc, docs: Doc[]) => docs.find((other) => other.key === doc.key && other.lang !== doc.lang);

/** Builds, guides, then labs in the order they were solved: the order of the pins. */
export function pinOrder(docs: Doc[]) {
  return [...docs].sort((a, b) => {
    const section = sectionKeys.indexOf(a.data.section) - sectionKeys.indexOf(b.data.section);
    if (section) return section;
    if (a.data.featured !== b.data.featured) return a.data.featured ? -1 : 1;
    const days = a.data.date.getTime() - b.data.date.getTime();
    return a.data.section === 'lab' ? days : -days;
  });
}

export const slug = (name: string) =>
  name.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
export const topicHref = (topic: string, lang: Language) => `${prefix(lang)}tags/${slug(topic)}/`;
export const topicsOf = (docs: Doc[]) => [...new Set(docs.flatMap((doc) => doc.topics))];

export const formatDate = (date: Date, lang: Language) =>
  new Intl.DateTimeFormat(text[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Athens' }).format(date);
