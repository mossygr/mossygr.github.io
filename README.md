# m0ss1

The source of [mossygr.github.io](https://mossygr.github.io): builds with ESP32 and Raspberry Pi, step-by-step guides and first security labs, in Greek and English.

Every page is a terminal window: commands are typed, then what they print appears line by line. The home page has the folders, the newest articles and a command line that works. The dark view is a printed circuit board, the light view is its schematic. The theme was made for this site and no other theme is used.

Built with [Astro](https://astro.build) as plain files. The site needs no server, sets no cookies and loads nothing from other sites.

```sh
npm ci
npm run dev            # write, with drafts visible
npm test               # articles, search, Markdown and the build audit
npm run build          # type check, build, then audit every page and link
npm run preview        # look at the built site
npm run test:browser   # real browser: layout, keyboard, contrast, search
```

Node 22.23.4 or newer is required. The browser tests use `/usr/bin/chromium` when it exists.

How to write an article, and how the look works: [SITE_EDITING_GUIDE.md](SITE_EDITING_GUIDE.md) (Greek).

## Licences

The code is under the [MIT licence](LICENSE). Texts, photographs and drawings are © mossygr. The fonts Tektur, Commissioner and JetBrains Mono are under the SIL Open Font License; their licences are published with the site in [`/assets/licenses/`](public/assets/licenses/).
