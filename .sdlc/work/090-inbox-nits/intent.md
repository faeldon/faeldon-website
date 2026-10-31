---
id: 090
slug: inbox-nits
tier: 1
impact: patch
stage: shipped
created: 2026-10-31
updated: 2026-10-31
shipped: 2026-10-31
idea:
depends_on:
---

# 090 — Pay down the open inbox nits: drop the heading-icon pipeline, slash the home breadcrumb, narrow the excerpt's italic rule

> Stage 1: why this change is worth making, in its originator's words. Read by `/sdlc:spec` at
> Tier 2, or by plan mode at Tier 1; `/sdlc:status` counts the open questions not yet struck.

## Problem

The inbox holds three small findings earlier ships approved unfixed, and the owner asked to clear
them all:

- **2026-10-28-1, a whole Markdown pipeline for one hover icon.** The GitHub-style permalink icon
  shown on hovering a post heading needs `@astrojs/markdown-remark`, `rehype-autolink-headings` and
  about 50 lines of `astro.config.mjs` that move MDX off Astro 7's default processor onto the older
  unified one. Heading ids, and so deep links like `/some-post/#a-heading`, came from Astro before
  any of it. That is two dependencies for Renovate and a non-default processor to keep working
  across Astro upgrades, for a decoration. The owner chose to drop the icon.
- **2026-10-31-1, the home breadcrumb `@id` has no trailing slash.** `src/components/SEO.astro:27`
  puts `homeURL` (`https://james.faeldon.com`) in every page's BreadcrumbList. 089's R3 promised
  every breadcrumb `@id` ends in `/`, and this one doesn't. A bare origin means the same as `/`, so
  nothing redirects, but the JSON-LD disagrees with the canonical and the sitemap.
- **2026-10-31-2, the excerpt's italic rule is a little broad.** `isAside` in `src/lib/posts.ts`
  drops any paragraph that starts and ends with `*`, so `*Note:* see this *here*`, ordinary text
  between two italic words, would be left out of the excerpt too. No current post has one; it
  matters for the next post, not today.

## Outcome

- The heading icon is gone: no `@astrojs/markdown-remark` or `rehype-autolink-headings` in
  `package.json` or the lockfile, no `linkIcon` or `markdown.processor` in `astro.config.mjs`, no
  `.anchor` styles in `src/pages/[slug].astro`.
- Every heading on every post keeps exactly the `id` it has today, and code blocks are still
  highlighted with `dark-plus`.
- Every page's Homepage breadcrumb `@id` is `https://james.faeldon.com/`, and `check:dist` fails if
  any BreadcrumbList `@id` doesn't end in `/`.
- An excerpt skips a paragraph only when the whole paragraph is one italic span;
  `*Note:* see this *here*` stays in. The home-page excerpts of all six posts are unchanged.
- `npm run lint`, `npm run build`, `check:urls` and `check:dist` all pass.
- `AGENTS.md`'s **Markdown** bullet describes the default processor, not the unified one.

## Affected

- **Area:** the Astro build config, post rendering, SEO JSON-LD, the excerpt helper.
- **Files & components:** `astro.config.mjs`, `package.json`, `package-lock.json`,
  `src/pages/[slug].astro`, `src/components/SEO.astro`, `src/lib/posts.ts`,
  `scripts/check-dist.mjs`, `AGENTS.md`.
- **Downstream:** visitors to every post page (they lose the hover icon, nothing else); anyone who
  linked to a heading (their links hold only if the ids do); search engines reading the breadcrumb
  JSON-LD; Renovate, with two fewer packages to bump.
- **Contracts:** "Published URLs don't move", which heading deep links count as here; "`master` is
  production".

## Constraints

- Every heading id comes out the same as today. A moved anchor is worse than a lost icon.
- Every post still compiles and looks the same apart from the icon, with Shiki's `dark-plus`
  highlighting.
- Lint, build and both checks pass; no post content or URL changes.

## Open questions

- ~~Do Astro 7's default processor's heading ids match today's exactly on all six posts, including
  headings with punctuation or repeated text?~~ Resolved: yes. It slugs with `github-slugger` too,
  and all 25 heading ids in `dist/` were identical before and after.
- ~~Does `markdown.shikiConfig` apply unchanged under the default processor, or does it need its
  own setting?~~ Resolved: it applies unchanged; code blocks still render `dark-plus`
  (`#1E1E1E`).

## Approach

Before changing anything, build and save every heading `id` in `dist/*/index.html` and the home
page's excerpts. Then delete the processor block, `linkIcon` and the two imports from
`astro.config.mjs`, `npm uninstall @astrojs/markdown-remark rehype-autolink-headings`, and delete the
`.anchor` CSS in `[slug].astro`. Rebuild and compare: the ids must be identical and the code blocks
must still carry `dark-plus`; any id that moves stops the change for a decision. Then the
breadcrumb, `` `${homeURL}/` `` in `SEO.astro`, with a `090-R` assertion in `check:dist` that every
BreadcrumbList `@id` ends in `/`. Then narrow the italic test in `isAside` to a single emphasis span
covering the whole paragraph (no `*` inside, as `/^\*[^*]+\*$/`), with the six excerpts unchanged.
Last, the `AGENTS.md` Markdown bullet and the comment above `markdown` in `astro.config.mjs`.

Nits taken in: 2026-10-28-1, 2026-10-31-1, 2026-10-31-2.
