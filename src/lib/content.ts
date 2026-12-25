import { statSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { prefix, text, type Language, type Section } from '../config/site';

type Entry = CollectionEntry<'docs'>;

export interface Doc {
  entry: Entry;
  data: Entry['data'];
  /** File name without language and extension; the same in both languages. */
  key: string;
  lang: Language;
  href: string;
  /** Short name for listings, menus and links to neighbours. */
  name: string;
  topics: string[];
  minutes: number;
  /** Size of the source file, the way `ls -h` writes it. */
  size: string;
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
    return { entry, data, key, lang, href, name: data.short ?? data.title, topics, minutes: minutes(entry.body ?? ''), size: size(statSync(entry.filePath!).size) };
  });
  return docs.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.key.localeCompare(b.key));
}

function minutes(body: string) {
  const prose = body.replace(/^```[\s\S]*?^```/gm, ' ').replace(/^import .*$/gm, ' ').replace(/<[^>]+>/g, ' ');
  return Math.max(1, Math.round((prose.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 200));
}

function size(bytes: number) {
  const kilobytes = bytes / 1024;
  return kilobytes < 10 ? `${(Math.ceil(kilobytes * 10) / 10).toFixed(1)}K` : `${Math.ceil(kilobytes)}K`;
}

export const inLanguage = (docs: Doc[], lang: Language) => docs.filter((doc) => doc.lang === lang);
export const inSection = (docs: Doc[], section: Section) => docs.filter((doc) => doc.data.section === section);
export const translation = (doc: Doc, docs: Doc[]) => docs.find((other) => other.key === doc.key && other.lang !== doc.lang);

export const slug = (name: string) =>
  name.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
export const topicHref = (topic: string, lang: Language) => `${prefix(lang)}tags/${slug(topic)}/`;
export const topicsOf = (docs: Doc[]) => [...new Set(docs.flatMap((doc) => doc.topics))];

export const formatDate = (date: Date, lang: Language) =>
  new Intl.DateTimeFormat(text[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Athens' }).format(date);
/** 2026-12-25, the form that sorts by itself. */
export const formatDay = (date: Date) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Athens' }).format(date);
