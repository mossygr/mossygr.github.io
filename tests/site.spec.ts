import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = {
  el: ['/', '/robot/', '/posts/gpi-case-2w-pi-zero-w-recalbox/', '/posts/magentatv-kodi/', '/posts/juice-shop/', '/posts/juice-shop-report/', '/posts/juice-shop-logs/', '/posts/brutus/', '/posts/xiaomi-camera/', '/posts/Lame/', '/labs/', '/guides/', '/archives/', '/tags/', '/search/'],
  en: ['/en/', '/en/robot/', '/en/posts/gpi-case-2w-pi-zero-w-recalbox/', '/en/posts/magentatv-kodi/', '/en/posts/juice-shop/', '/en/posts/juice-shop-report/', '/en/posts/juice-shop-logs/', '/en/posts/brutus/', '/en/posts/xiaomi-camera/', '/en/posts/lame/', '/en/labs/', '/en/guides/', '/en/archives/', '/en/tags/', '/en/search/'],
};
const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

for (const [lang, paths] of Object.entries(pages)) for (const path of paths) {
  test(`${path} fits every screen and loads without errors`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
    // The footer promises it: nothing is loaded from other sites.
    page.on('request', (request) => { if (!/^(data|blob):/.test(request.url()) && !request.url().startsWith(baseURL!)) problems.push(`outside: ${request.url()}`); });
    await page.setViewportSize(phone);
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toBeVisible();
    // Wide code and tables scroll inside their own box, never the whole page.
    for (const width of [320, 390, 768, 1100, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `at ${width} px`).toBe(0);
    }
    expect(problems).toEqual([]);
  });
}

// One page of every kind.
for (const path of ['/', '/robot/', '/posts/magentatv-kodi/', '/posts/juice-shop/', '/posts/juice-shop-report/', '/posts/juice-shop-logs/', '/posts/brutus/', '/posts/xiaomi-camera/', '/posts/Lame/', '/archives/', '/labs/', '/guides/', '/tags/', '/search/', '/en/', '/404.html']) {
  test(`${path} can be used by everyone, in both views`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const axe = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
    const violations = async (builder: AxeBuilder) => (await builder.analyze()).violations
      .map(({ id, nodes }) => `${id}: ${nodes.slice(0, 3).map((node) => node.target).join(' | ')}`);
    await page.setViewportSize(desktop);
    await page.goto(path);
    expect(await violations(axe().disableRules(['color-contrast'])), 'large screen').toEqual([]);
    // The drawings keep the real colours of the parts, and measuring their 1400 pieces takes most of a minute.
    await page.evaluate(() => document.querySelectorAll('.robot-guide svg').forEach((drawing) => drawing.remove()));
    expect(await violations(axe().withRules(['color-contrast'])), 'dark, large screen').toEqual([]);
    await page.locator('[data-theme-toggle]').click();
    await page.setViewportSize(phone);
    expect(await violations(axe()), 'light, small screen').toEqual([]);
  });
}

test('every picture of the guides loads', async ({ page }) => {
  await page.setViewportSize(desktop);
  for (const path of ['/posts/magentatv-kodi/', '/posts/gpi-case-2w-pi-zero-w-recalbox/', '/posts/Jerry/', '/posts/juice-shop/', '/posts/juice-shop-report/', '/posts/juice-shop-logs/', '/posts/brutus/', '/posts/xiaomi-camera/']) {
    await page.goto(path);
    const broken = await page.evaluate(async () => {
      const images = [...document.querySelectorAll('main img')] as HTMLImageElement[];
      for (const image of images) image.loading = 'eager';
      await Promise.all(images.map((image) => image.decode().catch(() => {})));
      return images.filter((image) => !image.naturalWidth || !image.alt.trim()).map((image) => image.src);
    });
    expect(broken, path).toEqual([]);
  }
});

test('the home terminal shows the newest articles and its command line works', async ({ page }) => {
  for (const [path, lang] of [['/', 'el'], ['/en/', 'en']]) {
    await page.goto(path);
    const everything: { href: string }[] = await page.request.get(`/search-index.${lang}.json`).then((response) => response.json());
    // The folders count every article, the listing holds only the first few.
    const counts = await page.locator('.tree-count').allInnerTexts();
    expect(counts.reduce((sum, count) => sum + parseInt(count, 10), 0)).toBe(everything.length);
    const entries = page.locator('.term .entry');
    await expect(entries).toHaveCount(5);
    const days = await entries.locator('time').allInnerTexts();
    expect(days).toEqual([...days].sort().reverse());
    await expect(page.locator('h1')).toHaveText('Access granted');

    const rows = page.locator('.term .console-row');
    await expect(rows).toHaveCount(0);
    await page.keyboard.press('/');
    await expect(page.locator('#home-console')).toBeFocused();
    await expect(page.locator('#console')).toBeHidden();
    await page.keyboard.type('ls');
    await expect(rows).toHaveCount(everything.length);
    await page.locator('#home-console').fill('');
    await expect(rows).toHaveCount(0);
    await page.keyboard.type('docker');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${path}posts/juice-shop/`));
  }
});

test('the terminal plays back once, and a key shows everything at once', async ({ page }) => {
  const hidden = () => page.evaluate(() => [...document.querySelectorAll('.term .line')].filter((line) => getComputedStyle(line).opacity === '0').length);
  await page.goto('/', { waitUntil: 'commit' });
  await page.locator('.term.is-playing').waitFor();
  const links = await page.locator('.term .entry').count();
  await expect.poll(hidden, { intervals: [100], timeout: 6000 }).toBe(0);
  await expect(page.locator('.is-playing')).toHaveCount(0);
  expect(links).toBe(5);

  await page.goto('/archives/', { waitUntil: 'commit' });
  await page.locator('.term.is-playing').waitFor();
  await page.keyboard.press('Shift');
  await expect(page.locator('.is-playing')).toHaveCount(0);
  expect(await hidden()).toBe(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/labs/');
  expect(await hidden()).toBe(0);
});

test('the labs page has every lab once, under its own category', async ({ page }) => {
  for (const lang of ['el', 'en']) {
    const folder = `src/content/docs/${lang}`;
    const topics = readdirSync(folder).map((file) => readFileSync(`${folder}/${file}`, 'utf8'))
      .filter((article) => /^section: lab$/m.test(article) && !/^draft: true$/m.test(article))
      .map((article) => article.match(/^ {2}topic: (.+)$/m)![1]);
    await page.goto(lang === 'en' ? '/en/labs/' : '/labs/');
    const links = await page.locator('.lab').evaluateAll((all) => all.map((link) => link.getAttribute('href')));
    expect(new Set(links).size).toBe(topics.length);
    expect(links).toHaveLength(topics.length);
    const jumps = page.locator('.lab-index a');
    await expect(jumps).toHaveCount(new Set(topics).size);
    for (const jump of await jumps.all()) {
      const [, topic, count] = (await jump.innerText()).match(/^(.+) (\d+)$/)!;
      expect(topics.filter((name) => name === topic)).toHaveLength(Number(count));
      await expect(page.locator(`section[aria-labelledby="${(await jump.getAttribute('href'))!.slice(1)}"] .lab`)).toHaveCount(Number(count));
    }
  }
});

test('hints and solutions of a lab stay closed until they are asked for', async ({ page }) => {
  await page.goto('/posts/juice-shop/');
  const parts = page.locator('.prose details');
  await expect(parts).toHaveCount(6);
  expect(await parts.evaluateAll((all) => all.filter((part) => (part as HTMLDetailsElement).open).length)).toBe(0);
  const solution = parts.nth(1);
  await expect(solution.locator('img').first()).toBeHidden();
  await solution.locator('summary').click();
  await expect(solution.locator('img').first()).toBeVisible();
});

test('search opens with the keyboard, ignores accents and leads to the right part', async ({ page }) => {
  await page.goto('/labs/');
  await page.keyboard.press('/');
  const input = page.locator('#console input');
  await expect(input).toBeFocused();
  await input.fill('καλωδια');
  const rows = page.locator('#console .console-row');
  await expect(rows.first()).toContainText('Ρομπότ 4WD');
  await page.keyboard.press('ArrowDown');
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/robot\/#/);
  expect(await page.evaluate(() => Boolean(document.querySelector(`[id="${decodeURIComponent(location.hash.slice(1))}"]`)))).toBe(true);

  await page.goto('/labs/');
  const button = page.locator('.search-open');
  await button.click();
  await input.fill('zzzz');
  await expect(page.locator('#console .console-status')).toContainText('Δεν βρέθηκε κάτι');
  await page.keyboard.press('Escape');
  await expect(page.locator('#console')).toBeHidden();
  await expect(button).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#console')).toBeVisible();
});

test('the console understands its commands', async ({ page }) => {
  await page.goto('/labs/');
  const run = async (command: string) => {
    // A new address shows up before the page behind it has its scripts.
    await page.waitForLoadState();
    if (!await page.locator('#console').isVisible()) await page.keyboard.press('/');
    await page.locator('#console input').fill(command);
  };
  const rows = page.locator('#console .console-row');
  const folder = 'src/content/docs/el';
  const articles = readdirSync(folder).map((file) => readFileSync(`${folder}/${file}`, 'utf8')).filter((article) => !/^draft: true$/m.test(article));
  const inSection = (name: string) => articles.filter((article) => article.match(/^section: (.+)$/m)![1] === name).length;
  await run('ls labs');
  await expect(rows).toHaveCount(inSection('lab'));
  await run('ls');
  await expect(rows).toHaveCount(articles.length);
  await run('help');
  await rows.filter({ hasText: 'ls guides' }).click();
  await expect(page.locator('#console input')).toHaveValue('ls guides');
  await expect(rows).toHaveCount(inSection('guide'));
  await run('theme');
  await expect(rows).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await run('open lame');
  await expect(rows).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/posts\/Lame\/$/);
  await run('cd οδηγοι');
  await expect(rows).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/guides\/$/);
  await run('en');
  await expect(rows).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/guides\/$/);
});

test('the search page works from a shared link', async ({ page }) => {
  await page.goto('/en/search/?q=recalbox');
  await expect(page.locator('main .console-row').first()).toContainText('GPi Case 2W');
});

test('dark is the default and the choice is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-theme-toggle]').click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.goto('/robot/');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('[data-theme-toggle]')).toHaveAttribute('aria-label', /πλακέτα/);
});

test('the language button leads to the same article', async ({ page }) => {
  await page.goto('/posts/Lame/');
  await page.locator('.language').click();
  await expect(page).toHaveURL(/\/en\/posts\/lame\/$/);
  await page.locator('.language').click();
  await expect(page).toHaveURL(/\/posts\/Lame\/$/);
  await page.goto('/tags/ρομποτική/');
  await page.locator('.language').click();
  await expect(page).toHaveURL(/\/en\/tags\/robotics\/$/);
});

test('the menu of small screens opens and closes', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/');
  const menu = page.locator('.menu');
  await menu.locator('summary').click();
  await expect(menu.getByRole('link', { name: 'Οδηγοί' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open');
  await menu.locator('summary').click();
  await page.locator('h1').click({ position: { x: 5, y: 5 }, force: true });
  await expect(menu).not.toHaveAttribute('open');
});

for (const size of [phone, desktop]) {
  test(`contents lead to each part and follow the reading, ${size.width} px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(size);
    await page.goto('/robot/');
    const contents = page.locator('.contents');
    const links = contents.locator('nav a');
    const total = await links.count();
    for (const index of [0, Math.floor(total / 2), total - 1]) {
      if (size === phone) await contents.locator('summary').click();
      const link = links.nth(index);
      await link.click();
      const id = decodeURIComponent((await link.getAttribute('href'))!.slice(1));
      const top = () => page.evaluate((target) => document.getElementById(target)!.getBoundingClientRect().top, id);
      await expect.poll(top).toBeGreaterThanOrEqual(64);
      await expect.poll(top).toBeLessThan(size.height - 60);
      await expect(link).toHaveAttribute('aria-current', 'true');
      if (size === phone) await expect(contents).not.toHaveAttribute('open');
    }
    await expect(links.first()).toHaveClass(/is-read/);
  });
}

test('the copy button gives the exact code', async ({ page }) => {
  await page.goto('/robot/');
  const block = page.locator('.code').nth(2);
  await block.locator('.code-copy').click();
  await expect(block.locator('.code-copy')).toHaveText('Αντιγράφηκε');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await block.locator('code').textContent());
});

test('pictures open large and close again', async ({ page }) => {
  await page.goto('/posts/magentatv-kodi/');
  const picture = page.locator('.zoom').first();
  await picture.click();
  const viewer = page.locator('.viewer');
  await expect(viewer.locator('img')).toBeVisible();
  await viewer.locator('img').click();
  await expect(viewer).toHaveClass(/is-full/);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(picture).toBeFocused();
});

test('the robot diagram zooms and shows each wire', async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto('/robot/');
  await expect(page.locator('#viewer-pict svg text, #viewer-harness svg text')).toHaveCount(359);
  await expect(page.locator('#conn tbody tr')).toHaveCount(36);
  await expect(page.locator('#conn tbody td')).toHaveCount(216);
  const row = page.locator('#conn tbody tr[data-w="11"]');
  await row.focus();
  await page.keyboard.press('Enter');
  await expect(row).toHaveClass(/sel/);
  await expect(page.locator('#info')).toBeVisible();
  await expect(page.locator('#viewer-pict')).toBeFocused();
  await page.locator('#info .x').click();
  await expect(page.locator('#info')).toBeHidden();
  const drawing = page.locator('#viewer-pict > svg');
  const before = await drawing.getAttribute('style');
  await page.locator('#viewer-pict [data-z="in"]').click();
  await expect.poll(() => drawing.getAttribute('style')).not.toBe(before);
  const firmware = await page.locator('.prose a[href$=".zip"]').first().getAttribute('href');
  expect((await page.request.get(firmware!)).ok()).toBe(true);
});

test('old addresses still lead somewhere useful', async ({ page }) => {
  for (const [from, to] of [['/categories/arduino/', '/tags/arduino/'], ['/tags/htb/', '/tags/hack-the-box/'], ['/en/posts/test/', '/en/posts/lame/'], ['/page2/', '/archives/']]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  }
});

test('everything can be read without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: phone, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.is-playing')).toHaveCount(0);
  await expect(page.locator('.term .entry').last()).toBeVisible();
  await page.goto('/posts/magentatv-kodi/');
  await expect(page.locator('.prose p').first()).toBeVisible();
  await expect(page.locator('.code-copy').first()).toBeHidden();
  await page.locator('.contents summary').click();
  await expect(page.locator('.contents nav a').first()).toBeVisible();
  await page.locator('.menu summary').click();
  await expect(page.locator('.menu nav a').first()).toBeVisible();
  await page.goto('/search/');
  await expect(page.locator('noscript .note')).toBeVisible();
  await context.close();
});

test('an old service worker removes itself and only its own copies', async ({ page }) => {
  await page.goto('/robots.txt');
  const caches = await page.evaluate(async () => {
    await window.caches.open('chirpy-1');
    await window.caches.open('another-app');
    await navigator.serviceWorker.register('/sw.js');
    for (let i = 0; i < 100 && (await window.caches.keys()).length > 1; i++) await new Promise((done) => setTimeout(done, 100));
    return window.caches.keys();
  });
  expect(caches).toEqual(['another-app']);
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});
