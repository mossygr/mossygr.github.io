import assert from 'node:assert/strict';
import test from 'node:test';
import { hexdump } from '../src/lib/hexdump.ts';

test('bytes are printed in the layout of xxd', () => {
  assert.equal(hexdump('Μπήκες. ESP32, labs', 9), [
    '00000000: ce9c cf80 ceae ceba ceb5 cf82 2e20 4553  ............. ES',
    '00000010: 5033 322c 206c 6162 73                   P32, labs',
  ].join('\n'));
  assert.equal(hexdump('x'.repeat(100), 2).split('\n').length, 2);
});
