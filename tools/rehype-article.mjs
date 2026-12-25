/**
 * Turns what Markdown produces into the parts the pages are built from:
 * code with a title and a copy button, pictures as figures, tables that scroll,
 * and notes (quotes) whose opening bold words are their title.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const LANGUAGES = { shell: 'Terminal', bash: 'Terminal', terminal: 'Terminal', shellscript: 'Terminal', cmd: 'Windows', bat: 'Windows', powershell: 'PowerShell', python: 'Python', cpp: 'C++', ini: 'INI', json: 'JSON', yaml: 'YAML', text: { el: 'Κείμενο', en: 'Text' }, plaintext: { el: 'Κείμενο', en: 'Text' } };
const WORDS = { el: { copy: 'Αντιγραφή', table: 'Πίνακας' }, en: { copy: 'Copy', table: 'Table' } };

const element = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const textNode = (value) => ({ type: 'text', value });
const isImage = (node) => node.type === 'element' && node.tagName === 'img';
const isBlank = (node) => node.type === 'text' && !node.value.trim();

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
      return element('figure', {}, title ? [link, element('figcaption', {}, [textNode(title)])] : [link]);
    };

    const noteTitle = (quote) => {
      const paragraph = quote.children.find((child) => child.type === 'element');
      const first = paragraph?.tagName === 'p' && paragraph.children[0];
      if (first?.type !== 'element' || first.tagName !== 'strong') return;
      first.properties.className = ['callout-title'];
      const next = paragraph.children[1];
      if (next?.type === 'text') next.value = next.value.trimStart();
    };

    (function walk(parent) {
      parent.children = parent.children.flatMap((node) => {
        if (node.type !== 'element') { if (node.children) walk(node); return [node]; }
        if (node.tagName === 'pre') return [code(node)];
        if (node.tagName === 'table') return [element('div', { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: words.table }, [node])];
        if (node.tagName === 'p' && node.children.some(isImage) && node.children.every((child) => isImage(child) || isBlank(child))) {
          return node.children.filter(isImage).map(picture);
        }
        if (node.tagName === 'blockquote') noteTitle(node);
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
