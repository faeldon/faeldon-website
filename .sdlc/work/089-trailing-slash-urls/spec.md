---
id: 089
slug: trailing-slash-urls
kind: spec
created: 2026-10-31
updated: 2026-10-31
---

# 089 — Emit the trailing-slash URLs Netlify serves, and fix the contact textarea and stiff excerpt · spec

> Tier 2 only. Reads from intent.md; read by plan.md. If you can't write a testable requirement
> list, the intent isn't understood yet — go back to Stage 1 rather than designing around the fog.

## Requirements

1. R1. `postPath(post)` returns `/<slug>/`, and `categoryPath(cat)` returns
   `/categories/<kebab>/`. `postSlug`, the `[slug].astro` route params and
   `scripts/expected-urls.txt` are unchanged.
2. R2. The two hard-coded internal links end in `/`: the index's Contact button (`/contact/`) and
   the category page's "all categories" (`/categories/`). The header's home link stays `/`.
3. R3. On every page, the canonical `href`, `og:url`, JSON-LD `url` and `mainEntityOfPage`, and
   the breadcrumb `@id`s for the site's own pages end in `/`. Each page's canonical is the exact
   `<loc>` the sitemap lists for it.
4. R4. `scripts/check-dist.mjs` fails the build if any page in `dist/` has a root-relative `href`
   that has no file extension, isn't `/`, and doesn't end in `/`; if any canonical doesn't end in
   `/`; or if any canonical is missing from `sitemap-0.xml`.
5. R5. `npm run check:urls` stays 15/15. After deploy, the plain and slash forms of every URL in
   `expected-urls.txt` both resolve on the live site (200, via at most one 301).
6. R6. On the contact page, the message textarea's rendered width never exceeds its form's width:
   it is `box-sizing: border-box`, scoped to `contact.astro`. Retires nit `2026-10-28-2`.
7. R7. `excerpt()` leaves out any paragraph that is only a link (`[text](url)`) or is wholly in
   italics (`*…*`). So the JSON maps post's excerpt starts with its subtitle and runs into "The
   repository has vector maps…", with no "Github Project" and no "I first wrote this post…".
   `check:dist` asserts that the index has neither phrase. Retires nit `2026-10-29-2`.
8. R8. No post's words change. `git diff master -- blog/` is empty.
9. R9. `AGENTS.md` says that the site emits trailing-slash URLs and that `check:dist` enforces it.

## Design

**One place for each URL.** `postPath` and `categoryPath` in `src/lib/posts.ts` gain the trailing
slash. Every emitter already goes through them (Article, PrevNext, PostMeta, the categories page,
and SEO's post `URL`), so R1 covers all of them at once. The route keeps using `postSlug`, which
doesn't change, and `check:urls` builds paths from `expected-urls.txt`, which doesn't call
`postPath`. So nothing about which pages exist changes. Non-post canonicals already come from
`Astro.url.pathname`, which is slash-terminated in a `build.format: 'directory'` build
(`/contact/`, `/categories/`, `/`). The breadcrumb uses the same `URL` and `homeURL`.

**Keep `trailingSlash: 'ignore'`.** `'always'` would make the dev server 404 the plain form. The
production behaviour comes from Netlify serving directory pages, not from Astro. R4's assertion
enforces what the site emits. `'ignore'` keeps dev and prod forgiving of both forms, as the live
site is.

**The excerpt** works on paragraphs (split on blank lines) before `plainText`. It drops a
paragraph matching `^\[[^\]]*\]\([^)]*\)$` (link only) or `^\*[^*][\s\S]*\*$` (wholly italic). This
helps every post. 2019-06-14 and 2019-07-09 also stop starting with "Github Project" and "Link to
the Website". The excerpt also feeds each post's meta description, which improves the same way.
`timeToRead` keeps counting every word.

**The textarea**: in `contact.astro`'s scoped style,
`form p textarea { box-sizing: border-box; }`. It's not a global `border-box` root, which would
change the sizing of every padded element site-wide and break 086's faithful-design check for one
textarea.

## Contracts touched

- **Published URLs don't move.** Kept. Pages exist at the same paths (R1, R5), and only the form
  the site writes in links and head tags changes. Both forms keep resolving, as Netlify serves them
  today. The canonical moves to the URL Netlify already redirects to, and the sitemap already
  lists, so search engines get one answer instead of two.
- **`master` is production.** Unchanged: CI runs lint, build and both checks, now with R4's
  assertions.

## Alternatives rejected

- **A separate `postUrl` for emitting, with `postPath` left alone.** It's two helpers that differ
  by one character, and the plain one would invite exactly the bug this fixes. Nothing needs the
  slashless form.
- **`trailingSlash: 'always'`.** It adds dev-server 404s for no production gain (above).
- **Moving the italic note lower in the post.** It fixes one post, while the `excerpt()` rule
  fixes every post's "Github Project" lead too, and leaves the post's words alone.
- **Turning off Netlify's pretty URLs** to serve the plain form. That changes production URL
  handling for every page, which is riskier than changing what the site emits.

## Verification

- `npm run lint && npm run build && npm run check:urls && npm run check:dist`. The new R4 and R7
  assertions pass. Run once with `postPath` reverted to check that R4 fails, then restore it.
- `grep -o 'rel="canonical" href="[^"]*"' dist/**/index.html` shows only slash-terminated URLs.
- After deploy, `curl -sIL` on the plain and slash form of each `expected-urls.txt` path: 200 via
  at most one 301 (R5).
- R6: the owner opens /contact/ on a phone. The textarea's right edge stays inside the card.
- R8: `git diff master --stat -- blog/` is empty.
