/** The bytes of a text the way `xxd` prints them: offset, eight pairs of bytes, and the readable characters. */
export function hexdump(text: string, lines: number, width = 16) {
  const bytes = new TextEncoder().encode(text);
  const rows: string[] = [];
  for (let at = 0; at < bytes.length && rows.length < lines; at += width) {
    const row = [...bytes.slice(at, at + width)];
    const hex = row.map((byte, index) => byte.toString(16).padStart(2, '0') + (index % 2 ? ' ' : '')).join('');
    const readable = row.map((byte) => (byte > 31 && byte < 127 ? String.fromCharCode(byte) : '.')).join('');
    rows.push(`${at.toString(16).padStart(8, '0')}: ${hex.padEnd(width * 2.5)} ${readable}`);
  }
  return rows.join('\n');
}
