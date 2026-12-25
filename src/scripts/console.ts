/**
 * The console searches the site and understands a few commands. Everything it can
 * do is also listed as a row, so nobody has to know or type a command.
 */
import { prefix, sectionKeys, sections, type Language, type Section } from '../config/site';
import { fold, search, type SearchItem } from '../lib/search';

interface Row {
  title: string;
  detail?: string | { text: string; hit: boolean }[];
  tag?: string;
  section?: string;
  href?: string;
  run?: () => void;
}

const lang = document.documentElement.lang as Language;
const base = prefix(lang);
const say = {
  el: {
    help: 'δες όλες τις εντολές', ls: 'δείξε τα άρθρα μιας ενότητας', open: 'άνοιξε ένα άρθρο με το όνομά του', cd: 'πήγαινε σε μια ενότητα',
    theme: 'άλλαξε ανάμεσα σε πλακέτα και σχηματικό', lang: 'read this page in English', home: 'γύρισε στην αρχική', unknown: 'Δεν υπάρχει τέτοιο άρθρο. Δοκίμασε ls για να τα δεις όλα.',
  },
  en: {
    help: 'list every command', ls: 'list the articles of a section', open: 'open an article by name', cd: 'go to a section',
    theme: 'switch between board and schematic', lang: 'διάβασε τη σελίδα στα ελληνικά', home: 'back to the home page', unknown: 'No such article. Try ls to see them all.',
  },
}[lang];

let index: Promise<SearchItem[]> | undefined;
const load = () => (index ??= fetch(document.body.dataset.searchIndex!).then((response) => {
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<SearchItem[]>;
}).catch((error) => { index = undefined; throw error; }));

const other = document.querySelector<HTMLAnchorElement>('.language')!;
const switchLanguage = () => { location.href = other.href; };
const goHome = () => { location.href = base; };
const switchTheme = () => document.querySelector<HTMLButtonElement>('[data-theme-toggle]')?.click();
const names: Record<string, Section> = Object.fromEntries(sectionKeys.flatMap((key) =>
  [key, `${key}s`, sections[key].path.slice(0, -1), sections[key].el.name, sections[key].el.one, sections[key].en.name].map((name) => [fold(name), key])));

const article = (item: SearchItem): Row => ({ title: item.name, detail: item.description, tag: item.sectionName, section: item.section, href: item.href });

/** Rows for a command, or undefined when the input is something to search for. */
async function command(input: string, type: (value: string) => void): Promise<{ rows: Row[]; status?: string } | undefined> {
  const [name = '', ...rest] = fold(input).trim().split(/\s+/);
  const argument = rest.join(' ');
  const sectionRow = (key: Section): Row => ({ title: `ls ${sections[key].path.slice(0, -1)}`, detail: sections[key][lang].lead, section: key, run: () => type(`ls ${sections[key].path.slice(0, -1)}`) });
  const all: Row[] = [
    ...sectionKeys.map(sectionRow),
    { title: 'theme', detail: say.theme, run: switchTheme },
    { title: lang === 'el' ? 'en' : 'el', detail: say.lang, run: switchLanguage },
  ];
  switch (name) {
    case '': return { rows: [...all, { title: 'help', detail: say.help, run: () => type('help') }] };
    case 'help': case '?': case 'βοηθεια': case 'man':
      return {
        rows: [
          ...all,
          { title: 'open …', detail: say.open, run: () => type('open ') },
          { title: 'cd …', detail: say.cd, run: () => type('cd ') },
          { title: 'cd ~', detail: say.home, run: goHome },
        ],
      };
    case 'ls': case 'dir': {
      const items = await load();
      const section = names[argument.replace(/\/$/, '')];
      return { rows: items.filter((item) => !argument || !section || item.section === section).map(article) };
    }
    case 'cd': {
      if (!argument || argument === '~' || argument === '..' || argument === '/') return { rows: [{ title: 'cd ~', detail: say.home, run: goHome }] };
      const matches = [...new Set(Object.keys(names).filter((key) => key.startsWith(argument.replace(/\/$/, ''))).map((key) => names[key]))];
      return { rows: matches.map((key) => ({ title: sections[key][lang].name, detail: sections[key][lang].lead, section: key, href: base + sections[key].path })) };
    }
    case 'open': case 'cat': {
      const items = await load();
      const rows = items.filter((item) => !argument || fold(`${item.name} ${item.title} ${item.key} ${item.key.replaceAll('-', ' ')}`).includes(argument)).map(article);
      return { rows, status: rows.length ? undefined : say.unknown };
    }
    case 'theme': return { rows: [{ title: 'theme', detail: say.theme, run: switchTheme }] };
    case 'en': case 'el': case 'lang': return name === lang ? undefined : { rows: [{ title: name, detail: say.lang, run: switchLanguage }] };
    default: return undefined;
  }
}

document.querySelectorAll<HTMLElement>('[data-console]').forEach((box) => {
  const input = box.querySelector('input')!;
  const list = box.querySelector<HTMLOListElement>('.console-rows')!;
  const status = box.querySelector<HTMLElement>('.console-status')!;
  const words = { empty: input.dataset.empty!, error: input.dataset.error! };
  let turn = 0;

  const type = (value: string) => { input.value = value; input.focus(); void update(); };

  async function update() {
    const mine = ++turn;
    const query = input.value;
    if (!query.trim() && 'quiet' in box.dataset) {
      list.replaceChildren();
      status.textContent = '';
      return;
    }
    try {
      const printed = await command(query, type);
      const answer = printed ?? {
        rows: search(await load(), query).map((hit): Row => ({
          title: hit.item.name,
          detail: hit.excerpt,
          tag: hit.heading || hit.item.sectionName,
          section: hit.item.section,
          href: hit.href,
        })),
        status: undefined,
      };
      if (mine !== turn) return;
      // What a command prints comes line by line; search results change with every key, so they do not.
      list.classList.toggle('is-printing', Boolean(printed));
      list.replaceChildren(...answer.rows.map(render));
      list.childNodes.forEach((row, at) => (row as HTMLElement).style.setProperty('--row', String(Math.min(at, 20))));
      status.textContent = answer.rows.length ? '' : (answer.status ?? words.empty);
    } catch {
      if (mine !== turn) return;
      list.replaceChildren();
      status.textContent = words.error;
    }
  }

  function render(row: Row) {
    const item = document.createElement('li');
    const target = document.createElement(row.href ? 'a' : 'button');
    target.className = 'console-row';
    if (row.section) target.dataset.section = row.section;
    if (target instanceof HTMLAnchorElement) target.href = row.href!;
    else { target.type = 'button'; target.addEventListener('click', row.run!); }
    if (row.run) target.classList.add('is-command');
    const title = document.createElement('strong');
    title.textContent = row.title;
    target.append(title);
    if (row.tag) {
      const tag = document.createElement('span');
      tag.className = 'console-tag';
      tag.textContent = row.tag;
      target.append(' ', tag);
    }
    if (row.detail) {
      const detail = document.createElement('span');
      detail.className = 'console-detail';
      const pieces = typeof row.detail === 'string' ? [{ text: row.detail, hit: false }] : row.detail;
      detail.append(...pieces.map((piece) => {
        if (!piece.hit) return document.createTextNode(piece.text);
        const mark = document.createElement('mark');
        mark.textContent = piece.text;
        return mark;
      }));
      target.append(' ', detail);
    }
    item.append(target);
    return item;
  }

  input.addEventListener('input', () => void update());
  box.addEventListener('keydown', (event) => {
    const targets = [input, ...list.querySelectorAll<HTMLElement>('.console-row')];
    const at = targets.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      targets[Math.max(0, Math.min(targets.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
    } else if (event.key === 'Enter' && at === 0 && !event.isComposing) {
      event.preventDefault();
      targets[1]?.click();
    }
  });
  box.addEventListener('console:show', () => { input.select(); void update(); });
  if (!box.closest('dialog')) {
    input.value = new URLSearchParams(location.search).get('q') ?? '';
    void update();
  }
});

/* From the button, "/" or Ctrl+K: the command line of the page if it has one, otherwise the dialog. */
const dialog = document.querySelector<HTMLDialogElement>('#console')!;
const inPage = document.querySelector<HTMLInputElement>('main [data-console] input');
function open() {
  if (dialog.open) return;
  if (inPage) {
    inPage.focus({ preventScroll: true });
    inPage.scrollIntoView({ block: 'center' });
    return;
  }
  dialog.showModal();
  dialog.querySelector('[data-console]')?.dispatchEvent(new Event('console:show'));
}
document.querySelectorAll('[data-console-open]').forEach((button) => button.addEventListener('click', open));
dialog.querySelector('[data-console-close]')?.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
document.addEventListener('keydown', (event) => {
  const typing = (event.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
  if ((event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
    event.preventDefault();
    open();
  }
});
