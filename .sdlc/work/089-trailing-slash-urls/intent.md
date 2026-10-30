---
id: 089
slug: trailing-slash-urls
tier: 2
impact: patch
stage: shipped
created: 2026-10-31
updated: 2026-10-31
shipped: 2026-10-31
idea:
depends_on:
---

# 089 — Emit the trailing-slash URLs Netlify serves, and fix the contact textarea and stiff excerpt

> Stage 1: why this change is worth making, in its originator's words. Read by `/sdlc:spec` at
> Tier 2, or by plan mode at Tier 1; `/sdlc:status` counts the open questions not yet struck.

## Problem

Netlify serves every page at its trailing-slash URL, and the plain form 301s to it. Checked live on
2026-10-31: `/this-blog-site-is-alive` → `/this-blog-site-is-alive/`, and the same for
`/categories/coding`, `/categories` and `/contact`. The site, though, writes the plain form
everywhere:

- **Head tags:** a post's `<link rel="canonical">`, `og:url` and JSON-LD `url` are all
  `https://james.faeldon.com/this-blog-site-is-alive`, a URL that redirects. Meanwhile the
  sitemap lists `…/this-blog-site-is-alive/`. So search engines get two answers for the same page,
  and a canonical that points at a redirect is a weak one.
- **Internal links:** every link between pages goes through a 301 first: the index's post titles,
  category links, prev/next, "all categories", the Contact button, and the header's home link.

This came from 086's review (nit 2 at that ship). It was never recorded in the inbox.

Two small nits come along:

- **`2026-10-28-2`:** the contact form's message textarea runs past the card's right edge on
  phones. It's `width: 100%` plus padding, and `box-sizing: inherit` has no `border-box` root.
  It's carried over from the Gatsby site.
- **`2026-10-29-2`:** the home-page excerpt for the JSON maps post reads "…down to the barangays.
  Github Project I first wrote this post in June 2019…": the link text and the italic note run
  into the summary.

## Outcome

- Every URL the built site emits for its own pages (canonical, `og:url`, JSON-LD `url` and
  `mainEntityOfPage`, breadcrumbs, and every internal `href`) is the trailing-slash form that
  Netlify serves without a redirect. The home page stays `/`. A `check:dist` assertion fails the
  build if any internal page link or canonical lacks the slash.
- Every published URL still resolves. `npm run check:urls` stays 15/15, and both the plain and
  slash forms of each post keep working on the live site, as now.
- The sitemap and the canonical name the same URL for each page.
- On a 390px phone, the contact textarea stays inside the card.
- The JSON maps post's home-page excerpt reads as a summary: no "Github Project", no "I first
  wrote this post…".

## Affected

- **Area:** URL generation, the SEO head, the contact page, excerpts.
- **Files & components:** `src/lib/posts.ts` (`postPath`, `categoryPath`, `excerpt`),
  `src/components/SEO.astro`, the components and pages that hard-code links (`Header.astro`,
  `index.astro`, `categories/[category].astro`), `src/styles/global.css` or `contact.astro`,
  `scripts/check-dist.mjs`, and possibly `blog/2026-10-29/index.mdx`.
- **Downstream:** search engines (the canonical changes for every page), and readers, who skip a
  redirect on each click. External links and bookmarks to either form keep working.
- **Contracts:** "Published URLs don't move" in `AGENTS.md`. Every URL keeps resolving, and only
  the form the site emits changes. It's always Tier 2 under `.sdlc/SDLC.md` because it touches
  `postPath`.

## Constraints

- Every URL in `scripts/expected-urls.txt` keeps resolving, and nothing new is redirected.
- Slug derivation (lodash `kebabCase` of slug or title) is unchanged; only the trailing slash is
  added.
- Post words are unchanged (086's R14 rule). If the excerpt fix touches the post, only the note
  may move.
- `/sitemap.xml` keeps its 301 to `/sitemap-index.xml`.

## Open questions

- ~~Should `postPath` itself end in `/`, or should a separate `postUrl` be used for emitting? The
  route param and `check:urls` use the slug without the slash.~~ Resolved: `postPath` and
  `categoryPath` end in `/`; the route uses `postSlug` and `check:urls` doesn't call them (R1).
- ~~Should `astro.config.mjs` move from `trailingSlash: 'ignore'` to `'always'`, so the dev server
  and `astro check` enforce it too? Is that safe with Netlify's own handling?~~ Resolved: keep
  `'ignore'`; `check:dist` enforces what the site emits (R4).
- ~~Should the excerpt be fixed in `excerpt()` (skip link-only and italic-note paragraphs, which
  helps every post), or by moving the note in the post?~~ Resolved: in `excerpt()`, leaving post
  words alone (R7, R8).
- ~~Should the textarea fix be a global `box-sizing: border-box` root (it changes every element's
  sizing, so check each page) or local to the form?~~ Resolved: scoped to `contact.astro` (R6).
- ~~Does the canonical change need anything in Google Search Console, or is it enough for the
  sitemap and canonical to agree?~~ Resolved: nothing to do; once canonical and sitemap agree, the
  next crawl follows them.
