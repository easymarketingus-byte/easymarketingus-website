import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    lang: z.enum(['vi', 'en']),
    slug: z.string(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Easy Marketing Team'),
    coverImage: z.string(),
    coverAlt: z.string(),
    readTime: z.string().optional(),
    alternateSlug: z.string().optional(),
  }),
});

export const collections = { blog };
