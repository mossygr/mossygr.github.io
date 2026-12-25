#!/usr/bin/env node
/** Reads the built site the way a browser would and lists everything that is broken in it. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mossygr.github.io';

const walk = (directory) => readdirSync(directory, { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name)).sort();
const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The articles as they were written, with the address and the code each one should have. */
function articles(root) {
  return walk(join(root, 'src/content/docs')).filter((file) => /\.mdx?$/.test(file)).map((file) => {
    const source = readFileSync(file, 'utf8');
    const front = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
    const field = (name) => front.match(new RegExp(`^${name}:\\s*["']?(.*?)["']?\\s*$`, 'm'))?.[1];
    const lang = basename(dirname(file));
    const key = basename(file).replace(/\.mdx?$/, '');
    return {
      file: relative(root, file), lang, key,
      draft: field('draft') === 'true',
      path: field('permalink') ?? `${lang === 'en' ? '/en' : ''}/posts/${key}/`,
      code: [...source.matchAll(/^([ \t]*)```[^\n]*\n([\s\S]*?)^\1```/gm)].map(([, indent, code]) => trimEnd(code.replaceAll(new RegExp(`^${indent}`, 'gm'), ''))),
    };
  });
}

const trimEnd = (code) => code.replace(/\n+$/, '');
const decode = (text) => text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|quot|apos|lt|gt|nbsp));/gi, (_, hex, number, name) =>
  name ? { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0' }[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(number)));

function readPage(file) {
  const html = readFileSync(file, 'utf8');
  const markup = html.replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1</$2>');
  const elements = [...markup.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(([, tag, attributes]) => ({
    tag: tag.toLowerCase(),
    ...Object.fromEntries([...attributes.matchAll(/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)]
      .map(([, name, a, b, c]) => [name.toLowerCase(), decode(a ?? b ?? c ?? '')])),
  }));
  const all = (tag, test = () => true) => elements.filter((element) => element.tag === tag && test(element));
  const link = (rel) => all('link', (element) => (element.rel ?? '').split(' ').includes(rel));
  return {
    html, elements, all, link,
    ids: new Set(elements.map((element) => element.id).filter(Boolean)),
    noindex: all('meta', (element) => element.name === 'robots' && element.content.includes('noindex')).length > 0,
    moved: all('meta', (element) => element['http-equiv'] === 'refresh').length > 0,
  };
}

export function auditDist({ root = PROJECT, dist = join(root, 'dist') } = {}) {
  if (!isFile(join(dist, 'index.html'))) throw new Error('There is no dist/index.html. Build the site first.');
  const errors = [];
  const files = walk(dist);
  const address = (file) => '/' + relative(dist, file).replace(/index\.html$/, '');
  const pages = new Map(files.filter((file) => extname(file) === '.html').map((file) => [address(file), readPage(file)]));
  const docs = articles(root);
  let links = 0;

  /** The page or file a local address leads to; external ones return undefined. */
  function follow(reference, from, where) {
    if (!reference || /^(?:data|blob|mailto|tel):/.test(reference)) return undefined;
    const url = new URL(reference, SITE + encodeURI(from));
    if (url.origin !== SITE) return undefined;
    links++;
    const path = decodeURIComponent(url.pathname);
    const page = pages.get(path);
    if (!page && !isFile(join(dist, path))) errors.push(`${where}: nothing at ${path}`);
    else if (page && url.hash && !page.ids.has(decodeURIComponent(url.hash.slice(1)))) errors.push(`${where}: no part ${decodeURIComponent(url.hash)} in ${path}`);
    return { path, page };
  }

  for (const [path, page] of pages) {
    const wrong = (problem) => errors.push(`${path}: ${problem}`);
    const canonical = page.link('canonical');
    const lang = page.all('html')[0]?.lang;
    if (lang !== (path.startsWith('/en/') ? 'en' : 'el')) wrong(`wrong language "${lang}"`);
    if (canonical.length !== 1) wrong('needs exactly one canonical link');

    for (const element of page.elements) {
      for (const name of ['href', 'src', 'poster', 'xlink:href']) {
        if (element[name] === undefined) continue;
        const target = follow(element[name], path, path);
        const hidden = target?.page?.noindex && !target.page.moved;
        if (element.tag === 'a' && hidden && target.path !== path) wrong(`links to the unlisted page ${target.path}`);
        if (element.tag === 'a' && target?.page?.moved && !page.moved) wrong(`links to the old address ${target.path}`);
        // The footer promises no cookies and no ads: nothing may load from another site.
        const loads = name !== 'href' || (element.tag === 'link' && !/canonical|alternate/.test(element.rel));
        if (loads && element.tag !== 'a' && /^(?:https?:)?\/\//.test(element[name]) && !element[name].startsWith(SITE)) wrong(`loads ${element[name]} from another site`);
      }
    }
    if (page.moved) {
      const refresh = page.all('meta', (element) => element['http-equiv'] === 'refresh')[0].content.replace(/^0;url=/, '');
      if (canonical[0]?.href !== SITE + refresh) wrong('the canonical address and the new address differ');
      if (follow(refresh, path, path)?.page?.moved) wrong('leads to an address that has moved too');
      continue;
    }

    if (canonical[0] && decodeURI(canonical[0].href) !== SITE + path) wrong(`canonical is ${canonical[0].href}`);
    if (page.all('h1').length !== 1) wrong('needs exactly one h1');
    if (!/<title>[^<]+<\/title>/.test(page.html)) wrong('has no title');
    if (!page.all('meta', (element) => element.name === 'description')[0]?.content) wrong('has no description');
    for (const image of page.all('img')) if (image.alt === undefined) wrong(`${image.src} has no alt text`);
    for (const [id, count] of Object.entries(Object.groupBy(page.elements.filter((element) => element.id), (element) => element.id))) {
      if (count.length > 1) wrong(`the id ${id} appears ${count.length} times`);
    }
    // Translations have to name each other, or search engines ignore both.
    const languages = page.link('alternate').filter((element) => element.hreflang);
    for (const alternate of languages) {
      const target = follow(alternate.href, path, path);
      const back = target?.page?.link('alternate').some((element) => element.hreflang === lang && element.href === canonical[0]?.href);
      if (!back) wrong(`${target?.path} does not point back as its ${lang} version`);
    }
  }

  for (const doc of docs) {
    const path = decodeURI(doc.path);
    const page = pages.get(path);
    if (doc.draft) {
      if (page) errors.push(`${path}: is a draft but was published`);
      continue;
    }
    if (!page) { errors.push(`${doc.file}: there is no page at ${path}`); continue; }
    const code = [...page.html.matchAll(/<pre\b[^>]*><code\b[^>]*>([\s\S]*?)<\/code><\/pre>/g)].map(([, inner]) => trimEnd(decode(inner.replace(/<[^>]*>/g, ''))));
    if (JSON.stringify(code) !== JSON.stringify(doc.code)) errors.push(`${path}: the code on the page differs from ${doc.file}`);
    const translated = docs.some((other) => other.key === doc.key && other.lang !== doc.lang && !other.draft);
    if (translated && page.link('alternate').filter((element) => element.hreflang).length !== 3) errors.push(`${path}: is not linked to its translation`);
  }

  for (const file of files.filter((name) => extname(name) === '.css')) {
    for (const [, , reference] of readFileSync(file, 'utf8').matchAll(/url\((['"]?)(.*?)\1\)/g)) follow(reference, address(file), address(file));
  }

  // The site map holds every page that should be found, and nothing else.
  const listed = new Set([...readFileSync(join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => decodeURI(decode(url)).replace(SITE, '')));
  for (const [path, page] of pages) {
    const expected = !page.noindex && !path.endsWith('/search/');
    if (expected !== listed.has(path)) errors.push(`${path}: ${expected ? 'is missing from' : 'should not be in'} the site map`);
  }
  for (const path of listed) if (!pages.has(path)) errors.push(`${path}: is in the site map but does not exist`);

  // Search leads to every article, and to parts that exist.
  for (const lang of ['el', 'en']) {
    const name = `search-index.${lang}.json`;
    const items = JSON.parse(readFileSync(join(dist, name), 'utf8'));
    const expected = docs.filter((doc) => doc.lang === lang && !doc.draft).map((doc) => decodeURI(doc.path));
    if (JSON.stringify(items.map((item) => decodeURI(item.href)).sort()) !== JSON.stringify(expected.sort())) errors.push(`${name}: does not list every article once`);
    for (const item of items) for (const [id] of item.parts) if (id) follow(`${item.href}#${encodeURIComponent(id)}`, '/', name);
  }

  // The robot's files are used to build a real machine, so they may not change by accident.
  const checksums = join(root, 'tests/robot-checksums.json');
  if (existsSync(checksums)) {
    for (const [path, sum] of Object.entries(JSON.parse(readFileSync(checksums, 'utf8')))) {
      const file = path.startsWith('public/') ? join(dist, path.slice(7)) : join(root, path);
      if (!isFile(file) || createHash('sha256').update(readFileSync(file)).digest('hex') !== sum) errors.push(`${path}: changed`);
    }
  }
  return { articles: docs.length, pages: pages.size, links, errors: [...new Set(errors)] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, ...counts } = auditDist();
  console.log(`${counts.articles} articles, ${counts.pages} pages, ${counts.links} local links checked.`);
  for (const error of errors) console.error(`✗ ${error}`);
  console.log(errors.length ? `${errors.length} problems.` : 'No problems.');
  process.exitCode = errors.length ? 1 : 0;
}
