import { languages, prefix, sectionKeys, sections, text, type Language, type Section } from '../config/site';
import moved from '../config/moved.json';
import { allDocs, inLanguage, inSection, topicHref, topicsOf, translation, type Doc } from './content';

interface Base {
  path: string;
  lang: Language;
  /** The same page in the other language, when it exists. */
  alternate?: string;
  title: string;
  description: string;
}
export type Route =
  | (Base & { view: 'home' })
  | (Base & { view: 'topics' })
  | (Base & { view: 'search' })
  | (Base & { view: 'article'; doc: Doc })
  | (Base & { view: 'list'; docs: Doc[]; section?: Section })
  | { view: 'moved'; path: string; lang: Language; to: string };

export async function routes(): Promise<Route[]> {
  const docs = await allDocs();
  const pages: Route[] = [];
  for (const lang of languages) {
    const t = text[lang];
    const base = prefix(lang);
    const other = prefix(lang === 'el' ? 'en' : 'el');
    const local = inLanguage(docs, lang);
    const page = (path: string, title: string, description: string) => ({ path: base + path, alternate: other + path, lang, title, description });

    pages.push({ view: 'home', ...page('', t.tagline, t.description) });
    for (const section of sectionKeys) {
      const { path, [lang]: names } = sections[section];
      pages.push({ view: 'list', section, docs: inSection(local, section), ...page(path, names.name, names.lead) });
    }
    pages.push({ view: 'list', docs: local, ...page('archives/', t.allTitle, t.allLead) });
    pages.push({ view: 'topics', ...page('tags/', t.topics, t.topicsLead) });
    pages.push({ view: 'search', ...page('search/', t.search, t.searchLead) });

    for (const topic of topicsOf(local)) {
      pages.push({
        view: 'list',
        docs: local.filter((doc) => doc.topics.includes(topic)),
        path: topicHref(topic, lang),
        alternate: translatedTopic(topic, local, docs) ?? `${other}tags/`,
        lang,
        title: topic,
        description: `${t.topicLead} ${topic}.`,
      });
    }
    for (const doc of local) {
      const { title, description } = doc.data;
      pages.push({ view: 'article', doc, path: doc.href, alternate: translation(doc, docs)?.href, lang, title, description });
    }
  }
  return [...pages, ...oldAddresses(pages)];
}

/** Translations list their topics in the same order, so the position gives the pair. */
function translatedTopic(topic: string, local: Doc[], docs: Doc[]) {
  for (const doc of local) {
    const pair = translation(doc, docs);
    const match = pair?.topics[doc.topics.indexOf(topic)];
    if (pair && match) return topicHref(match, pair.lang);
  }
}

/** Addresses of earlier versions of the site that now live somewhere else. */
function oldAddresses(pages: Route[]): Route[] {
  const known = new Set(pages.map((page) => decodeURI(page.path)));
  return Object.entries(moved).map(([path, to]) => {
    if (known.has(path)) throw new Error(`moved.json: ${path} is a page of the site.`);
    if (!known.has(to)) throw new Error(`moved.json: ${path} points to ${to}, which does not exist.`);
    return { view: 'moved', path, to, lang: path.startsWith('/en/') ? 'en' : 'el' };
  });
}
