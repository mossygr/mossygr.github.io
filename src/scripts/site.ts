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

/* The greeting of the home page is decoded once, letter by letter. */
const greeting = document.querySelector<HTMLElement>('[data-decode]');
if (greeting && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const text = greeting.textContent!;
  const noise = '01<>/\\|#$%&*+=?';
  // In a terminal that is being played back, it waits for its turn.
  const started = performance.now() + (parseInt(greeting.style.getPropertyValue('--at'), 10) || 0);
  // Screen readers get the text as it is, not the noise.
  greeting.setAttribute('aria-label', text);
  const step = (now: number) => {
    const known = Math.max(0, Math.floor((now - started) / 45));
    greeting.textContent = [...text].map((letter, index) => (index < known || letter === ' ' ? letter : noise[Math.floor(Math.random() * noise.length)])).join('');
    if (known < text.length) requestAnimationFrame(step);
    else greeting.removeAttribute('aria-label');
  };
  requestAnimationFrame(step);
}

/* An early version of the site installed a service worker that kept old pages. Remove it where it survives. */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then((all) => all.filter((worker) => worker.scope === `${location.origin}/`).forEach((worker) => worker.unregister()))
    .catch(() => {});
}
