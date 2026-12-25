import { prefix, site, text, type Language } from '../config/site';
import { allDocs, inLanguage } from './content';

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function feed(lang: Language) {
  const items = inLanguage(await allDocs(), lang).map(({ href, data }) => {
    const link = new URL(href, site.url).href;
    return `<item><title>${escape(data.title)}</title><link>${escape(link)}</link><guid>${escape(link)}</guid><pubDate>${data.date.toUTCString()}</pubDate><description>${escape(data.description)}</description></item>`;
  });
  const channel = `<title>${site.name}</title><link>${site.url}${prefix(lang)}</link><description>${escape(text[lang].description)}</description><language>${lang}</language>`;
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>${channel}\n${items.join('\n')}\n</channel></rss>\n`);
}
