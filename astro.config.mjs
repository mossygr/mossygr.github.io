import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import rehypeArticle from './tools/rehype-article.mjs';
import remarkHeadings from './tools/remark-headings.mjs';
import codeTitle from './tools/shiki-code-title.mjs';

export default defineConfig({
  site: 'https://mossygr.github.io',
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkHeadings], rehypePlugins: [rehypeArticle] }),
    shikiConfig: {
      theme: 'css-variables',
      transformers: [codeTitle],
      langAlias: { terminal: 'shellscript', shell: 'shellscript', cmd: 'bat' },
    },
  },
});
