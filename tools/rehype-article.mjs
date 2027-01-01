/**
 * Turns what Markdown produces into the parts the pages are built from:
 * code with a title and a copy button, pictures as figures, tables that scroll,
 * notes (quotes) whose opening bold words are their title, and the steps of a write-up:
 * a paragraph that opens with [?], [+] or [-], and a caption that opens with "Evidence 3.".
 * A command inside the text may break between its words, but not inside an option or a file name.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const LANGUAGES = { shell: 'Terminal', bash: 'Terminal', terminal: 'Terminal', shellscript: 'Terminal', cmd: 'Windows', bat: 'Windows', powershell: 'PowerShell', python: 'Python', cpp: 'C++', ini: 'INI', json: 'JSON', yaml: 'YAML', text: { el: 'Κείμενο', en: 'Text' }, plaintext: { el: 'Κείμενο', en: 'Text' } };
const WORDS = {
  el: { copy: 'Αντιγραφή', table: 'Πίνακας', signs: { '?': 'Υπόθεση', '+': 'Επιβεβαιώθηκε', '-': 'Δεν δούλεψε' } },
  en: { copy: 'Copy', table: 'Table', signs: { '?': 'Hypothesis', '+': 'Confirmed', '-': 'Did not work' } },
};
const SIGNS = { '?': 'ask', '+': 'yes', '-': 'no' };
const EVIDENCE = /^(?:Απόδειξη|Evidence) (\d+)\. /;

const element = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const textNode = (value) => ({ type: 'text', value });
const isImage = (node) => node.type === 'element' && node.tagName === 'img';
const isBlank = (node) => node.type === 'text' && !node.value.trim();
/** Longer words, such as an address, may still break anywhere. */
const LONGEST_WORD = 24;

export default function rehypeArticle() {
  return async (tree, file) => {
    const lang = /[\\/]docs[\\/]en[\\/]/.test(String(file.path ?? file.history?.[0])) ? 'en' : 'el';
    const words = WORDS[lang];
    const images = [];

    const code = (pre) => {
      const language = pre.properties['data-language'] ?? pre.properties.dataLanguage ?? 'text';
      const named = LANGUAGES[language] ?? language;
      const title = pre.properties['data-title'] ?? pre.properties.dataTitle ?? (typeof named === 'string' ? named : named[lang]);
      return element('figure', { className: ['code'] }, [
        element('figcaption', {}, [
          element('span', {}, [textNode(title)]),
          element('button', { type: 'button', className: ['code-copy'], hidden: true, ariaLabel: `${words.copy}: ${title}` }, [textNode(words.copy)]),
        ]),
        pre,
      ]);
    };
    const picture = (image) => {
      images.push(image);
      const { title, ...properties } = image.properties;
      image.properties = { ...properties, loading: 'lazy', decoding: 'async' };
      const link = element('a', { href: image.properties.src }, [image]);
      if (!title) return element('figure', {}, [link]);
      const [label, number] = title.match(EVIDENCE) ?? [];
      const caption = label ? [element('b', {}, [textNode(label.trim())]), textNode(` ${title.slice(label.length)}`)] : [textNode(title)];
      return element('figure', number ? { id: `evidence-${number}` } : {}, [link, element('figcaption', {}, caption)]);
    };

    const noteTitle = (quote) => {
      const paragraph = quote.children.find((child) => child.type === 'element');
      const first = paragraph?.tagName === 'p' && paragraph.children[0];
      if (first?.type !== 'element' || first.tagName !== 'strong') return;
      first.properties.className = ['callout-title'];
      const next = paragraph.children[1];
      if (next?.type === 'text') next.value = next.value.trimStart();
    };

    const step = (paragraph) => {
      const first = paragraph.children[0];
      const [opening, sign] = (first?.type === 'text' && first.value.match(/^\[([?+-])\] /)) || [];
      if (!sign) return;
      first.value = first.value.slice(opening.length);
      paragraph.properties = { ...paragraph.properties, className: ['step', `step-${SIGNS[sign]}`] };
      paragraph.children.unshift(element('span', { className: ['step-sign'], role: 'img', ariaLabel: `${words.signs[sign]}:` }, [textNode(`[${sign}]`)]), textNode(' '));
    };

    const inlineCode = (code) => {
      const parts = code.children.length === 1 && code.children[0].type === 'text' ? code.children[0].value.split(/(\s+)/) : [];
      const stays = (word) => word.trim() && word.length <= LONGEST_WORD;
      if (parts.length === 1 && stays(parts[0])) code.properties = { ...code.properties, className: ['whole'] };
      if (parts.length > 1) code.children = parts.map((word) => (stays(word) ? element('span', { className: ['whole'] }, [textNode(word)]) : textNode(word)));
    };

    (function walk(parent) {
      parent.children = parent.children.flatMap((node) => {
        if (node.type !== 'element') { if (node.children) walk(node); return [node]; }
        if (node.tagName === 'pre') return [code(node)];
        if (node.tagName === 'code') { inlineCode(node); return [node]; }
        if (node.tagName === 'table') { walk(node); return [element('div', { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: words.table }, [node])]; }
        if (node.tagName === 'p' && node.children.some(isImage) && node.children.every((child) => isImage(child) || isBlank(child))) {
          return node.children.filter(isImage).map(picture);
        }
        if (node.tagName === 'blockquote') noteTitle(node);
        if (node.tagName === 'p') step(node);
        walk(node);
        return [node];
      });
    })(tree);

    // The size in the page keeps the text from jumping while pictures load.
    await Promise.all(images.map(async (image) => {
      const { src } = image.properties;
      if (!src.startsWith('/')) return;
      const path = join('public', decodeURI(src));
      if (!existsSync(path)) throw new Error(`The picture ${path} does not exist.`);
      const { width, height } = await sharp(path).metadata();
      Object.assign(image.properties, { width, height });
    }));
  };
}
