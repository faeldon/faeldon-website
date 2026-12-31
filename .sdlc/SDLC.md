# Process

> This repo's answers to the process guide, which the skills read with this file
> (`docs.process.guide` in `sdlc.py config`). Each block here, a heading or a `- **lead**`
> bullet, stands in for the guide's block of the same heading path, or lead, when it holds text of
> its own, and is read after its parent's block there when the guide has none like it. A heading
> with nothing under it only places what follows. Copy any block of the guide here to change it
> for this repo; delete a prompt to keep what the guide says.

## The point of the process

### The failure it stops

A push to `master` that breaks the live site at james.faeldon.com, or moves a published post's URL.

Netlify builds and deploys every push to `master`, so a change CI didn't see go green is tested
first in production. A post's URL comes from its frontmatter `slug` or, failing that, its
`title`. Editing a title looks like a typo fix and silently breaks every inbound
link and search result for that post.

## Tiers: the overhead control

### Always Tier 0: content, documentation and small configuration

The workflow is for big changes to the website or its framework. These skip it, whatever the size
of the diff and although the site is live, unless they touch something listed as Tier 2 below:

- **Posts.** Writing, editing, renaming or taking down a post, with its images. A new post's path
  goes into `scripts/expected-urls.txt`. A renamed or removed one needs a redirect in
  `netlify.toml` in the same change; `npm run check:urls` fails without it.
- **Small website changes.** The site's name and description, the list of projects, a link, a
  redirect, wording, or a small fix to how a page looks.
- **Documentation.** `README.md`, `AGENTS.md`, `.sdlc/` and code comments, as long as they still
  match the code and the site. A change that makes them describe something the code doesn't do yet
  belongs with the change that builds it.
- **GitHub configuration.** Repository settings, labels, templates, Dependabot and small workflow
  edits. Where a doc describes the setting, update it in the same change. Removing or loosening the
  required `build` check, or what merges by itself, is not small: it decides what reaches the live
  site unchecked.

They still have to pass `npm run lint`, `npm run build`, `npm run check:urls` and
`npm run check:dist` before they land.

### Always Tier 2, whatever the size of the diff

- **Slug derivation.** Anything touching `postPath`/`postSlug` in `src/lib/posts.ts`, or the
  addresses the `[slug].astro` route builds, can move every post's URL at once.
- **The service worker.** `public/sw.js` unregisters the worker the Gatsby site installed.
  Deleting it, caching it, or registering anything at `/sw.js` can leave returning visitors on
  the old cached site.
- **Astro or MDX major upgrades.** CI's `automerge` job leaves Dependabot's majors unmerged on
  purpose. They touch every page and the content collection.

## Where a change is worked: one worktree per change

### What a worktree needs

`node_modules`, which is gitignored. `commands.worktree_setup` runs `npm ci` in the new
worktree. It needs Node 24 (`.nvmrc`), the version CI and Netlify use.

Nothing from the main checkout: a worktree sits inside it, at `.claude/worktrees/NNN-slug/`, and
`vite.tsconfig` in `astro.config.mjs` keeps the build on the worktree's own `tsconfig.json`.
Without that line, Vite finds the main checkout's config too, and the build fails with
`Tsconfig not found astro/tsconfigs/strict` whenever the main checkout has no `node_modules`.

## Running the stages

### Stage 1 — Plan → `/sdlc:intent`

#### Push-backs at Stage 1

A change that *Always Tier 0* above covers needs no intent: say so and stop. A post that needs a
new component or integration is a change to the site, and gets one.

### Stage 4 — Test

#### The gate and the slower check

- **Gate (`npm run lint`):** ESLint and `prettier --check` over the source, the first step CI
  runs. It says nothing about whether the site builds.
- **Slower check (`npm run build`):** `astro check` (types and the post frontmatter schema),
  then the full static build Netlify runs. It catches MDX that fails to compile, bad
  frontmatter and missing images. Run whenever `src/`, `public/`, `blog/`, `scripts/`, the
  Astro, Netlify or TypeScript config, or the dependencies change. After it,
  `npm run check:urls && npm run check:dist` check the output the way CI does.

### Stage 5 — Ship → `/sdlc:ship`

#### The path to users

Every push to `master` deploys: Netlify builds and publishes it to james.faeldon.com within
minutes, with no release step in between. A pull request that `/sdlc:close` opens merges
itself by rebase once the required `build` check passes. An admin's direct push to `master`
deploys without waiting for it. CI's `automerge` job also merges Dependabot's patch and minor npm
PRs (Monday mornings, and security fixes as they come) once `build` passes, and those deploy the
same way without passing through this process.

### Stage 6 — Maintain → `/sdlc:health`

#### What the scans watch

No scan is configured.
