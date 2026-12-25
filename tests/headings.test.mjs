import assert from 'node:assert/strict';
import test from 'node:test';
import remarkHeadings from '../tools/remark-headings.mjs';

const text = (value) => ({ type: 'text', value });
const heading = (depth, ...children) => ({ type: 'heading', depth, children });

test('a fixed anchor is read from the heading and removed from its text', () => {
  const node = heading(2, { type: 'strong', children: [text('Ο κώδικας')] }, text(' {#guide-code}'));
  remarkHeadings()({ type: 'root', children: [node] });
  assert.equal(node.data.hProperties.id, 'guide-code');
  assert.equal(node.children.at(-1).value, '');
});

test('headings sit below the title of the page and skip no level', () => {
  const nodes = [1, 2, 5, 1].map((depth) => heading(depth, text(`Level ${depth}`)));
  remarkHeadings()({ type: 'root', children: nodes });
  assert.deepEqual(nodes.map((node) => node.depth), [2, 3, 4, 2]);
  assert.equal(nodes[0].children[0].value, 'Level 1');
});
