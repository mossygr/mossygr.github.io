import assert from 'node:assert/strict';
import test from 'node:test';
import rehypeArticle from '../tools/rehype-article.mjs';

const element = (tagName, properties = {}, ...children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const run = async (...children) => {
  const tree = { type: 'root', children };
  await rehypeArticle()(tree, { path: '/site/src/content/docs/el/test.md' });
  return tree.children;
};

test('code gets its title and a copy button, and stays as it was', async () => {
  const pre = element('pre', { 'data-language': 'cpp', 'data-title': 'robot.h' }, element('code', {}, text('a == b')));
  const [figure] = await run(pre);
  assert.deepEqual(figure.properties.className, ['code']);
  assert.equal(figure.children[0].children[0].children[0].value, 'robot.h');
  assert.equal(figure.children[0].children[1].tagName, 'button');
  assert.equal(figure.children[1], pre);
});

test('pictures become figures with their real size', async () => {
  const [first, second] = await run(element('p', {},
    element('img', { src: '/assets/robot/desktop_diagram.png', alt: 'Diagram', title: 'Λεζάντα' }), text('\n'),
    element('img', { src: 'https://example.com/a.png', alt: 'Elsewhere' })));
  const [link, caption] = first.children;
  assert.equal(link.properties.href, '/assets/robot/desktop_diagram.png');
  assert.ok(link.children[0].properties.width > 0 && link.children[0].properties.height > 0);
  assert.equal(caption.children[0].value, 'Λεζάντα');
  assert.equal(second.children.length, 1);
});

test('numbered evidence can be linked to', async () => {
  const [figure] = await run(element('p', {}, element('img', { src: 'https://example.com/a.png', alt: 'List', title: 'Απόδειξη 4. Η λίστα.' })));
  assert.equal(figure.properties.id, 'evidence-4');
  const [label, rest] = figure.children[1].children;
  assert.equal(label.children[0].value + rest.value, 'Απόδειξη 4. Η λίστα.');
});

test('a paragraph that opens with a sign becomes a step', async () => {
  const [ask, yes, no, plain] = await run(...['[?] Γιατί;', '[+] Ναι.', '[-] Όχι.', 'Το [?] στη μέση.'].map((value) => element('p', {}, text(value))));
  assert.deepEqual([ask, yes, no].map((node) => node.properties.className[1]), ['step-ask', 'step-yes', 'step-no']);
  assert.equal(ask.children[0].properties.ariaLabel, 'Υπόθεση:');
  assert.equal(ask.children[2].value, 'Γιατί;');
  assert.equal(plain.properties.className, undefined);
});

test('a command in the text breaks between its words only', async () => {
  const [paragraph, table] = await run(
    element('p', {}, element('code', {}, text('nmap -sn')), text(' '), element('code', {}, text('getkeys.py')), text(' '), element('code', {}, text('/usr/share/nmap/nmap-mac-prefixes'))),
    element('table', {}, element('code', {}, text('-sT'))));
  const [command, , file, , long] = paragraph.children;
  assert.deepEqual(command.children.map((part) => part.properties?.className?.[0] ?? part.value), ['whole', ' ', 'whole']);
  assert.equal(command.children.map((part) => part.value ?? part.children[0].value).join(''), 'nmap -sn');
  assert.deepEqual(file.properties.className, ['whole']);
  assert.equal(long.properties.className, undefined);
  assert.deepEqual(table.children[0].children[0].properties.className, ['whole']);
});

test('a picture inside a sentence stays there', async () => {
  const [paragraph] = await run(element('p', {}, text('Πάτα '), element('img', { src: '/assets/a.png', alt: 'OK' })));
  assert.equal(paragraph.tagName, 'p');
});

test('tables scroll and can be reached with the keyboard', async () => {
  const [region] = await run(element('table'));
  assert.equal(region.properties.role, 'region');
  assert.equal(region.properties.tabIndex, 0);
  assert.equal(region.children[0].tagName, 'table');
});

test('only bold words that open a note become its title', async () => {
  const note = (...children) => element('blockquote', {}, text('\n'), element('p', {}, ...children));
  const [titled, plain] = await run(
    note(element('strong', {}, text('Ένταση')), text(' Το DFPlayer…')),
    note(text('Πάτα '), element('strong', {}, text('OK'))));
  const [title, rest] = titled.children[1].children;
  assert.deepEqual(title.properties.className, ['callout-title']);
  assert.equal(rest.value, 'Το DFPlayer…');
  assert.equal(plain.children[1].children[1].properties.className, undefined);
});
