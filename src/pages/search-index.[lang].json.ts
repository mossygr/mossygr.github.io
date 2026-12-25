import type { APIRoute, GetStaticPaths } from 'astro';
import { languages, type Language } from '../config/site';
import { allDocs, inLanguage } from '../lib/content';
import { searchItem } from '../lib/search-index';

export const getStaticPaths: GetStaticPaths = () => languages.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = async ({ params }) => {
  const docs = inLanguage(await allDocs(), params.lang as Language);
  return Response.json(await Promise.all(docs.map(searchItem)));
};
