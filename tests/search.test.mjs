import assert from 'node:assert/strict';
import test from 'node:test';
import { fold, search } from '../src/lib/search.ts';

const item = (key, title, parts, more = {}) => ({
  key, title, name: title, href: `/posts/${key}/`, section: 'build', sectionName: 'Κατασκευές', description: '', topics: [], parts, ...more,
});
const items = [
  item('robot', 'Ρομπότ 4WD', [['', '', 'Οδηγείται από τον browser.'], ['wiring', 'Διάγραμμα καλωδίωσης', 'Τα καλώδια της μπαταρίας είναι κόκκινα.']], { topics: ['ESP32-CAM'] }),
  item('case', 'GPi Case 2W', [['', '', 'Μια φορητή κονσόλα με Raspberry Pi.'], ['cable', 'Οθόνη', 'Ένα μόνο καλώδιο αρκεί.']]),
  item('lame', 'Lame', [['', '', 'nmap -sC -sV 10.10.10.3']], { topics: ['Hack The Box'] }),
];
const found = (query) => search(items, query).map((hit) => hit.item.key);
const marked = (hit) => hit.excerpt.filter((piece) => piece.hit).map((piece) => piece.text);

test('accents, case and final sigma do not matter', () => {
  assert.equal(fold('Ρομπότ ΚΑΛΏΔΙΟΣ'), 'ρομποτ καλωδιοσ');
  assert.deepEqual(found('ρομποτ'), ['robot']);
  assert.deepEqual(found('ΡΟΜΠΌΤ'), ['robot']);
});

test('Greek words are found in other forms', () => {
  assert.deepEqual(found('καλωδια'), ['robot', 'case']);
  assert.deepEqual(found('κονσόλες'), ['case']);
});

test('every word has to appear', () => {
  assert.deepEqual(found('καλωδιο οθονη'), ['case']);
  assert.deepEqual(found('ρομπότ nmap'), []);
  assert.deepEqual(found('δεν υπαρχει πουθενα'), []);
  assert.deepEqual(found('   '), []);
});

test('a word in the title counts more than one in the text', () => {
  const both = [items[1], item('pi', 'Raspberry Pi', [['', '', 'Τίποτα άλλο.']])];
  assert.equal(search(both, 'raspberry')[0].item.key, 'pi');
});

test('a hit leads to the right part and marks the original spelling', () => {
  const [hit] = search(items, 'καλωδια');
  assert.equal(hit.href, '/posts/robot/#wiring');
  assert.equal(hit.heading, 'Διάγραμμα καλωδίωσης');
  assert.deepEqual(marked(hit), ['καλώδια']);
});

test('technical words, topics and platforms are found', () => {
  assert.deepEqual(found('esp32'), ['robot']);
  assert.deepEqual(found('hack the box'), ['lame']);
  assert.deepEqual(found('nmap'), ['lame']);
  assert.deepEqual(found('10.10.10.3'), ['lame']);
});

test('long texts are cut around the match', () => {
  const long = [item('long', 'Μεγάλο', [['', '', `${'λέξη '.repeat(200)}στόχος ${'λέξη '.repeat(200)}`]])];
  const [hit] = search(long, 'στοχος');
  const text = hit.excerpt.map((piece) => piece.text).join('');
  assert.ok(text.length < 200 && text.startsWith('… ') && text.endsWith(' …'), text);
  assert.deepEqual(marked(hit), ['στόχος']);
});
