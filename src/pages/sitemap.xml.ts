import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { routes } from '../lib/routes';

export const GET: APIRoute = async () => {
  const urls = (await routes())
    .filter((route) => route.view !== 'moved' && route.view !== 'search')
    .map((route) => {
      const date = route.view === 'article' ? `<lastmod>${route.doc.data.date.toISOString()}</lastmod>` : '';
      return `<url><loc>${new URL(route.path, site.url).href.replace(/&/g, '&amp;')}</loc>${date}</url>`;
    });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
};
