import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { labTopicKeys } from './config/site';

/**
 * One file per article and language: src/content/docs/el/<name>.md and, once it
 * is translated, src/content/docs/en/<name>.md. The shared <name> links the two.
 */
const docs = defineCollection({
  loader: glob({
    base: './src/content/docs',
    pattern: '{el,en}/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z
    .object({
      title: z.string(),
      /** Name in listings and menus, when the title is long. */
      short: z.string().optional(),
      description: z.string(),
      section: z.enum(['build', 'guide', 'lab']),
      date: z.coerce.date(),
      /** Never change this after publishing. Without it: /posts/<name>/ */
      permalink: z.string().startsWith('/').endsWith('/').optional(),
      tags: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      /** Visible in `npm run dev`, left out of the published site. */
      draft: z.boolean().default(false),
      image: z.object({ path: z.string().startsWith('/'), alt: z.string().min(1) }).optional(),
      lab: z
        .object({
          platform: z.string(),
          /** `download` is a lab the reader runs on their own computer. */
          kind: z.enum(['machine', 'challenge', 'room', 'download']),
          /** The category on the labs page; the list is in src/config/site.ts. */
          topic: z.enum(labTopicKeys),
          tools: z.array(z.string()).default([]),
          partial: z.boolean().default(false),
        })
        .optional(),
    })
    .strict()
    .refine((data) => (data.section === 'lab') === Boolean(data.lab), {
      message: 'An article in the "lab" section needs a lab: block, and only labs have one.',
    }),
});

export const collections = { docs };
