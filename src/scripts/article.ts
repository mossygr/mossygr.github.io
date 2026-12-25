const prose = document.querySelector<HTMLElement>('.prose')!;

/* Copy buttons are in the page already; without a script they stay hidden. */
prose.querySelectorAll<HTMLButtonElement>('.code-copy').forEach((button) => {
  const code = button.closest('.code')!.querySelector('code')!;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.textContent = prose.dataset.copied!;
    } catch {
      getSelection()?.selectAllChildren(code);
      button.textContent = prose.dataset.copyManual!;
    }
    setTimeout(() => { button.textContent = prose.dataset.copy!; }, 2000);
  });
});

/* Contents: solder every pad up to the section being read. */
const contents = document.querySelector<HTMLDetailsElement>('.contents');
if (contents) {
  const links = [...contents.querySelectorAll<HTMLAnchorElement>('nav a')];
  const targets = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1)))!);
  const now = contents.querySelector<HTMLElement>('.contents-now')!;
  const wide = matchMedia('(min-width: 1120px)');
  const fit = () => { contents.open = wide.matches; };
  fit();
  wide.addEventListener('change', fit);

  let current = -2;
  const mark = () => {
    const line = innerHeight * 0.3;
    let at = targets.findLastIndex((target) => target.getBoundingClientRect().top <= line);
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) at = targets.length - 1;
    if (at === current) return;
    current = at;
    links.forEach((link, index) => {
      link.classList.toggle('is-read', index <= at);
      if (index === at) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    now.textContent = links[at]?.textContent ?? '';
    if (wide.matches) links[at]?.scrollIntoView({ block: 'nearest' });
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  }, { passive: true });
  mark();

  links.forEach((link) => link.addEventListener('click', () => { if (!wide.matches) contents.open = false; }));
  document.addEventListener('click', (event) => {
    if (!wide.matches && contents.open && !contents.contains(event.target as Node)) contents.open = false;
  });
}

/* Pictures open large. Without a script the same link shows the plain file. */
const pictures = [...prose.querySelectorAll<HTMLImageElement>('figure img')];
if (pictures.length) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  const large = document.createElement('img');
  const caption = document.createElement('p');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = prose.dataset.close!;
  close.addEventListener('click', () => viewer.close());
  const scroller = document.createElement('div');
  scroller.className = 'viewer-picture';
  scroller.tabIndex = 0;
  scroller.append(large);
  viewer.append(close, scroller, caption);
  document.body.append(viewer);
  // First tap fits the picture to the screen, the next one shows it in full size.
  large.addEventListener('click', () => viewer.classList.toggle('is-full'));
  viewer.addEventListener('click', (event) => { if (event.target === viewer || event.target === scroller) viewer.close(); });

  for (const picture of pictures) {
    let link = picture.closest('a');
    if (!link) {
      link = document.createElement('a');
      link.href = picture.getAttribute('src')!;
      picture.replaceWith(link);
      link.append(picture);
    }
    link.classList.add('zoom');
    link.setAttribute('aria-label', `${prose.dataset.zoom}: ${picture.alt}`);
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      large.src = link.href;
      large.alt = picture.alt;
      caption.textContent = picture.closest('figure')?.querySelector('figcaption')?.textContent ?? picture.alt;
      viewer.classList.remove('is-full');
      viewer.setAttribute('aria-label', picture.alt);
      viewer.showModal();
    });
  }
}
