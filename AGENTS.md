# AGENTS.md

altcoder (always lowercase), James Faeldon's blog at james.faeldon.com, for project notes and
opinions on AI, software and technology: Astro + MDX, static output, plain scoped CSS. Netlify
builds and deploys every push to `main`.

## Commands

- `npm ci`: install dependencies. Needs Node 24 (`.nvmrc`); `package-lock.json` is the only
  lockfile.
- `npm run lint`: ESLint (flat config: `@eslint/js`, `typescript-eslint`, `eslint-plugin-astro`)
  then `prettier --check .`. `npm run format` applies Prettier. Lint one file:
  `npx eslint src/lib/posts.ts`.
- `npm run build`: `astro check` (types, including the post frontmatter schema), then
  `astro build` into `dist/`. `npm run dev` serves it with reload, and `npm run preview` serves
  the build.
- `npm run check:urls`: fails if any URL in `scripts/expected-urls.txt`, the live sitemap as of the
  move off Gatsby, has neither a page in `dist/` nor a 301 in `netlify.toml`.
- `npm run check:dist`: assertions on the built HTML (the home page's list of posts, the
  service-worker kill switch, head tags and JSON-LD, the visit counter, no Google Analytics or
  Metomic). Both checks need a fresh `npm run build` first.

There are no unit tests. CI (`.github/workflows/ci.yml`) runs lint, build and both checks, as its
`build` job, on every pull request and every push to `main`.

## How changes are made

- **Content, documentation and small configuration** (Tier 0) skip the SDLC workflow: posts,
  wording, links, redirects, the project list, small visual fixes, docs and GitHub settings, as
  long as the docs, the code and the site still agree. Make the change, run lint, build and both
  checks, and show it to James, who says when it goes live.
- **Big changes to the website or its framework** start with `/sdlc:intent`: a redesign, a new page
  or feature, a major upgrade, or anything touching how URLs are derived, the service worker, the
  deploy setup or the required checks. Don't skip it unless James says so.

`.sdlc/SDLC.md` has the full rules, under *Tiers*.

## Architecture

- **Posts** are `blog/YYYY-MM-DD/index.mdx`, loaded as the `posts` content collection
  (`src/content.config.ts`, the frontmatter schema: `date`, `title`, `categories`, and optional
  `slug`, `subtitle`, `summary` and `project`). `summary` is the paragraph the home page shows, and
  `project` a name in `src/projects.ts`, the list under *Projects*. Images live in `public/img/` and
  are referenced as `/img/…`. Prettier ignores `blog/`.
- **URLs** come from `src/lib/posts.ts`: `postPath` is `/` + lodash `kebabCase` of the `slug`
  frontmatter, else the `title`, exactly as the Gatsby site derived it, plus a trailing `/`.
  Netlify serves every page at its slash URL and 301s the plain form, so every internal link and
  canonical uses the slash form, and `check:dist` fails the build on one that doesn't. The file
  also holds the sort (newest first), the excerpt (which skips link-only and italic-only
  paragraphs), the reading time and the date format.
- **Pages:** `src/pages/[slug].astro` (one per post, prev/next by date), `index.astro`,
  `categories/index.astro`, `categories/[category].astro`, and
  `manifest.webmanifest.ts` (icons resized from `src/favicon.png`).
- **Client-side JavaScript** is two small scripts, and the site works without either. The one in
  `src/components/Outline.astro` marks the section being read in a post's *On this page* list. The
  visit counter, inline at the end of `src/layouts/BaseLayout.astro`, is on every page: on
  james.faeldon.com, and no other host, it loads `/count.js`, which reports the visit to GoatCounter
  (`goatcounter` in `src/config.ts` is the site code). `check:dist` fails a page without exactly one
  counter, and a page with no outline that ships any script besides it.
- **`public/count.js`** is an unedited copy of GoatCounter's `public/count.js` at commit
  [`c031008`](https://github.com/arp242/goatcounter/blob/c031008/public/count.js), which ESLint and
  Prettier skip. Dependabot doesn't update it. To update it, download the file from a newer commit,
  read what changed, replace the copy whole and change the commit named here.
- **Layout:** `src/layouts/BaseLayout.astro` holds the `<head>` (fonts from `@fontsource`,
  `src/styles/global.css`, and `src/components/SEO.astro` for meta, OG and Twitter tags, the
  canonical link and JSON-LD), the header and the footer. Site metadata is in `src/config.ts`. The
  theme is CSS custom properties on `:root` in `global.css`.
- **Markdown** runs on Astro's default processor, with no remark or rehype plugins. It gives
  headings their ids with `github-slugger`, the ids the Gatsby site used, so `#heading` links hold;
  `check:dist` fails a post heading without one. `PostH2.astro` and `PostH3.astro` render a post's
  headings with a `#` link to themselves.
- **Netlify:** `netlify.toml` pins the build (`npm run build`, `dist`, Node 24), serves `/sw.js`
  uncached, and redirects `/sitemap.xml` to `/sitemap-index.xml`, and the addresses of pages
  that were taken down to `/`.
- **Dependabot** (`.github/dependabot.yml`) opens dependency PRs on Monday mornings, Manila
  time, for releases at least five days old (its cooldown), and security fixes as alerts come in.
  CI's `automerge` job merges the patch and minor npm ones by rebase once `build` passes; when
  one conflicts with `main`, Dependabot rebases it without being asked. Majors and GitHub Actions
  updates wait for a person.

## Invariants

- **Published URLs don't move.** Never change how slugs are derived (`src/lib/posts.ts`), or a
  published post's `title`/`slug`, without a redirect in `netlify.toml`. Every new post's path
  goes into `scripts/expected-urls.txt`.
- **`main` is production.** Anything merged there deploys immediately; it must lint, build and
  pass both checks. A ruleset on GitHub requires the `build` check before a pull request merges;
  admins may bypass it, and a direct push deploys without waiting for it.
- **`public/sw.js` is a kill switch** for the service worker the Gatsby site installed. Keep it,
  served with `Cache-Control: no-cache`, until no visitor could still have the old worker. Never
  register a new service worker at `/sw.js`.
