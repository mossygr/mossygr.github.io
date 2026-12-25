import './console';

const root = document.documentElement;

/* Dark is the board, light is its schematic. */
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
function showTheme() {
  const dark = root.dataset.theme !== 'light';
  const label = (dark ? toggle?.dataset.toLight : toggle?.dataset.toDark) ?? '';
  toggle?.setAttribute('aria-label', label);
  toggle?.setAttribute('title', label);
  themeColor?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
}
function setTheme(theme: 'dark' | 'light') {
  root.dataset.theme = theme;
  try { localStorage.setItem('m0ss1-theme', theme); } catch { /* Private windows may refuse. */ }
  showTheme();
}
toggle?.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'));
showTheme();

/* The small-screen menu is a <details>: it works without this, but should not stay open. */
const menu = document.querySelector<HTMLDetailsElement>('.menu');
document.addEventListener('click', (event) => {
  if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
});
menu?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  menu.open = false;
  menu.querySelector('summary')?.focus();
});

/* The chip shows what the pin under the pointer, or the focused one, is about. */
const chipInfo = document.querySelector<HTMLElement>('.chip-info');
document.querySelectorAll<HTMLElement>('.pin[data-info]').forEach((pin) => {
  const show = () => { if (chipInfo) { chipInfo.textContent = pin.dataset.info!; chipInfo.dataset.section = pin.dataset.section; } };
  const clear = () => { if (chipInfo) { chipInfo.textContent = chipInfo.dataset.default!; delete chipInfo.dataset.section; } };
  pin.addEventListener('pointerenter', show);
  pin.addEventListener('focus', show);
  pin.addEventListener('pointerleave', clear);
  pin.addEventListener('blur', clear);
});

/* An early version of the site installed a service worker that kept old pages. Remove it where it survives. */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then((all) => all.filter((worker) => worker.scope === `${location.origin}/`).forEach((worker) => worker.unregister()))
    .catch(() => {});
}
