/** The audit is only worth something if it notices damage, so every test breaks a small site on purpose. */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { auditDist } from '../tools/audit-dist.mjs';

const site = 'https://mossygr.github.io';
const page = ({ path, lang = 'el', other, head = '', body = '' }) => `<!doctype html><html lang="${lang}"><head><title>Page</title>
<meta name="description" content="About"><link rel="canonical" href="${site}${path}">
${other ? Object.entries({ [lang]: path, [lang === 'el' ? 'en' : 'el']: other, 'x-default': lang === 'el' ? path : other }).map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${site}${href}">`).join('') : ''}${head}</head>
<body><h1 id="top">Page</h1>${body}</body></html>`;

/** Builds a tiny valid site, applies the changes and returns what the audit says. */
function audit(changes = {}) {
  const root = mkdtempSync(join(tmpdir(), 'm0ss1-audit-'));
  const article = '<pre class="astro-code"><code><span class="line">a &#x3C; b</span></code></pre><a href="#top">Top</a>';
  const files = {
    'src/content/docs/el/first.md': '---\ntitle: First\n---\n```c\na < b\n```\n',
    'src/content/docs/en/first.md': '---\ntitle: First\npermalink: "/en/posts/one/"\n---\n```c\na < b\n```\n',
    'dist/index.html': page({ path: '/', body: '<a href="/posts/first/#top">First</a>' }),
    'dist/posts/first/index.html': page({ path: '/posts/first/', other: '/en/posts/one/', body: article }),
    'dist/en/posts/one/index.html': page({ path: '/en/posts/one/', lang: 'en', other: '/posts/first/', body: article }),
    'dist/old/index.html': `<html lang="el"><head><link rel="canonical" href="${site}/posts/first/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/posts/first/"></head></html>`,
    'dist/404.html': page({ path: '/404.html', head: '<meta name="robots" content="noindex">' }),
    'dist/sitemap.xml': ['/', '/posts/first/', '/en/posts/one/'].map((path) => `<loc>${site}${path}</loc>`).join(''),
    'dist/search-index.el.json': JSON.stringify([{ href: '/posts/first/', parts: [['', '', ''], ['top', 'Page', '']] }]),
    'dist/search-index.en.json': JSON.stringify([{ href: '/en/posts/one/', parts: [['', '', '']] }]),
  };
  for (const [path, change] of Object.entries(changes)) files[path] = typeof change === 'function' ? change(files[path]) : change;
  try {
    for (const [path, content] of Object.entries(files)) {
      if (content === null) continue;
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    return auditDist({ root }).errors;
  } finally { rmSync(root, { recursive: true, force: true }); }
}
const home = 'dist/index.html';
const add = (html) => (before) => before.replace('</body>', `${html}</body>`);
const finds = (changes, expected) => {
  const errors = audit(changes);
  assert.ok(errors.some((error) => expected.test(error)), `expected ${expected}, got ${JSON.stringify(errors)}`);
};

test('a healthy site has no problems', () => assert.deepEqual(audit(), []));

test('missing pages, files and parts of a page are found', () => {
  finds({ [home]: add('<a href="/nowhere/">x</a>') }, /nothing at \/nowhere\//);
  finds({ [home]: add('<img src="/lost.webp" alt="">') }, /nothing at \/lost\.webp/);
  finds({ [home]: add('<a href="/posts/first/#gone">x</a>') }, /no part #gone/);
  finds({ 'dist/style.css': 'a{background:url("/lost.png")}' }, /style\.css: nothing at \/lost\.png/);
});

test('an article that was not built, or a published draft, is found', () => {
  finds({ 'src/content/docs/el/second.md': '---\ntitle: Second\n---\n' }, /no page at \/posts\/second\//);
  finds({ 'src/content/docs/el/first.md': (before) => before.replace('---\n```', 'draft: true\n---\n```') }, /is a draft but was published/);
});

test('code that differs from the source is found', () => {
  finds({ 'dist/posts/first/index.html': (before) => before.replace('a &#x3C; b', 'a &#x3C;= b') }, /code on the page differs/);
});

test('unlisted pages may be neither linked nor in the site map', () => {
  const hidden = { 'dist/tool/index.html': page({ path: '/tool/', head: '<meta name="robots" content="noindex">' }) };
  assert.deepEqual(audit(hidden), []);
  finds({ ...hidden, [home]: add('<a href="/tool/">x</a>') }, /links to the unlisted page \/tool\//);
  finds({ ...hidden, 'dist/sitemap.xml': (before) => `${before}<loc>${site}/tool/</loc>` }, /\/tool\/: should not be in the site map/);
});

test('old addresses must lead straight to a page and not be used in links', () => {
  finds({ [home]: add('<a href="/old/">x</a>') }, /links to the old address \/old\//);
  finds({ 'dist/old/index.html': (before) => before.replaceAll('/posts/first/', '/gone/') }, /nothing at \/gone\//);
});

test('anything loaded from another site is found', () => {
  finds({ [home]: add('<script src="https://example.com/a.js"></script>') }, /loads https:\/\/example\.com\/a\.js/);
  assert.deepEqual(audit({ [home]: add('<a href="https://example.com/">x</a>') }), []);
});

test('damaged page information is found', () => {
  finds({ [home]: (before) => before.replace('lang="el"', 'lang="en"') }, /wrong language "en"/);
  finds({ [home]: (before) => before.replace('rel="canonical"', 'rel="nothing"') }, /exactly one canonical/);
  finds({ [home]: add('<h1>Second</h1>') }, /exactly one h1/);
  finds({ [home]: add('<img src="/404.html">') }, /has no alt text/);
  finds({ [home]: add('<p id="top"></p>') }, /the id top appears 2 times/);
  finds({ 'dist/en/posts/one/index.html': (before) => before.replaceAll('hreflang="el"', 'hreflang="fr"') }, /does not point back/);
  finds({ 'dist/sitemap.xml': (before) => before.replace(`<loc>${site}/posts/first/</loc>`, '') }, /\/posts\/first\/: is missing from the site map/);
});

test('search that misses an article is found', () => {
  finds({ 'dist/search-index.el.json': '[]' }, /search-index\.el\.json: does not list every article once/);
});
