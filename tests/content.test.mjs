import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(path, 'utf8');
const docs = new Map(['el', 'en'].flatMap((lang) => readdirSync(`src/content/docs/${lang}`)
  .map((file) => [`${lang}/${file.replace(/\.mdx?$/, '')}`, read(`src/content/docs/${lang}/${file}`)])));

/** People and search engines hold these addresses. New articles are added here once published. */
const published = {
  'el/burp-suite-firefox': '/posts/Burpsuite-on-firefox/',
  'el/emdee-five-for-life': '/posts/Emdee-five-for-life/',
  'el/find-the-easy-pass': '/posts/Find-The-Easy-Pass/',
  'el/freelancer': '/posts/FreeLancer/',
  'el/gpi-case-2w': '/posts/gpi-case-2w-pi-zero-w-recalbox/',
  'el/jack': '/posts/Jack/',
  'el/jerry': '/posts/Jerry/',
  'el/juice-shop': '/posts/juice-shop/',
  'el/juice-shop-report': '/posts/juice-shop-report/',
  'el/juice-shop-logs': '/posts/juice-shop-logs/',
  'el/brutus': '/posts/brutus/',
  'el/lame': '/posts/Lame/',
  'el/magentatv-kodi': '/posts/magentatv-kodi/',
  'el/reverse-engineering': '/posts/TryHackMe-Reverse-Engineering/',
  'el/robot-4wd': '/robot/',
  'el/templed': '/posts/Templed/',
  'el/weak-rsa': '/posts/Weak-RSA/',
  'el/xiaomi-camera': '/posts/xiaomi-camera/',
  'en/burp-suite-firefox': '/en/posts/burpsuite-on-firefox/',
  'en/emdee-five-for-life': '/en/posts/emdee-five-for-life/',
  'en/find-the-easy-pass': '/en/posts/find-the-easy-pass/',
  'en/freelancer': '/en/posts/freelancer/',
  'en/gpi-case-2w': '/en/posts/gpi-case-2w-pi-zero-w-recalbox/',
  'en/jack': '/en/posts/jack/',
  'en/jerry': '/en/posts/jerry/',
  'en/juice-shop': '/en/posts/juice-shop/',
  'en/juice-shop-report': '/en/posts/juice-shop-report/',
  'en/juice-shop-logs': '/en/posts/juice-shop-logs/',
  'en/brutus': '/en/posts/brutus/',
  'en/lame': '/en/posts/lame/',
  'en/magentatv-kodi': '/en/posts/magentatv-kodi/',
  'en/reverse-engineering': '/en/posts/tryhackme-reverse-engineering/',
  'en/robot-4wd': '/en/robot/',
  'en/templed': '/en/posts/templed/',
  'en/weak-rsa': '/en/posts/weak-rsa/',
  'en/xiaomi-camera': '/en/posts/xiaomi-camera/',
};

test('published addresses have not changed', () => {
  for (const [id, address] of Object.entries(published)) {
    const source = docs.get(id);
    assert.ok(source, `${id} is gone`);
    const [lang, key] = id.split('/');
    const permalink = source.match(/^permalink: "?(.*?)"?$/m)?.[1] ?? `${lang === 'en' ? '/en' : ''}/posts/${key}/`;
    assert.equal(permalink, address, id);
  }
});

test('a translation has the same section, date and number of topics as the original', () => {
  const facts = (source) => ({
    section: source.match(/^section: (.*)$/m)[1],
    date: source.match(/^date: (.*)$/m)[1],
    topics: source.match(/^tags: \[(.*)\]$/m)?.[1].split(',').length ?? 0,
  });
  for (const [id, source] of docs) {
    if (!id.startsWith('en/')) continue;
    const original = docs.get(id.replace('en/', 'el/'));
    assert.ok(original, `${id} has no Greek original`);
    assert.deepEqual(facts(source), facts(original), id);
  }
});

test('every file an article mentions exists', () => {
  for (const [id, source] of docs) {
    for (const [path] of source.matchAll(/\/assets\/[^\s"'),]+\.\w+/g)) assert.ok(existsSync(`public${decodeURI(path)}`), `${id}: ${path}`);
  }
});

test('every published file is used somewhere', () => {
  const everything = [...docs.values()].join('\n');
  const files = readdirSync('public/assets', { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && !entry.parentPath.endsWith('licenses'));
  for (const entry of files) {
    const path = `${entry.parentPath}/${entry.name}`.replace(/^public/, '');
    assert.ok(everything.includes(path), `${path} is not used by any article`);
  }
});

test('the robot table still describes all 36 wires', () => {
  const table = read('src/data/robot/connections.html');
  assert.equal([...table.matchAll(/<tr[^>]+data-w=/g)].length, 36);
  assert.equal([...table.matchAll(/<td\b/g)].length, 216);
  assert.equal(Object.keys(JSON.parse(read('src/data/robot/wires.json'))).length, 36);
});
