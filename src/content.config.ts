import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { projectNames } from './projects'

// Posts stay where they always were: blog/YYYY-MM-DD/index.mdx.
const posts = defineCollection({
  loader: glob({ pattern: '*/index.mdx', base: './blog' }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    categories: z.array(z.string()),
    slug: z.string().optional(),
    // The line under the title on the post's page.
    subtitle: z.string().optional(),
    // The paragraph under the title on the home page. Without one, the post's opening words.
    summary: z.string().optional(),
    // The project the post is about, by its name in src/projects.ts.
    project: z.enum(projectNames).optional(),
  }),
})

export const collections = { posts }
