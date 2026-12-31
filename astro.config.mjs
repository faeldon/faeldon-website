import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://james.faeldon.com',
  output: 'static',
  // Each page at <path>/index.html, as Gatsby built it, so Netlify serves /slug and /slug/ alike.
  build: { format: 'directory' },
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap()],
  // Pin this project's tsconfig. Vite otherwise finds the nearest one per file, and from an sdlc
  // worktree (nested inside the main checkout) that reaches the main checkout's tsconfig.json,
  // whose `extends` fails there unless it has its own node_modules.
  vite: { tsconfig: './tsconfig.json' },
  // Astro's default processor gives headings their ids with github-slugger, the ids the Gatsby site
  // used, so deep links to a heading hold. check:dist fails a post heading without one.
  markdown: {
    shikiConfig: { theme: 'light-plus' },
  },
})
