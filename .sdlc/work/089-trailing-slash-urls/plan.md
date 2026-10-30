---
id: 089
slug: trailing-slash-urls
kind: plan
created: 2026-10-31
updated: 2026-10-31
---

# 089 — Emit the trailing-slash URLs Netlify serves, and fix the contact textarea and stiff excerpt · plan

> Produced by Claude Code **plan mode**, then saved here once you approve it. Don't hand-write
> this — the value is that Claude read the codebase first. Copy the approved plan
> from ~/.claude/plans/ and trim it to the sections below.

## Files to change

**What I found while reading the code:**
- **Every URL builder.** Internal URLs come from `postPath` and `categoryPath`
  (`src/lib/posts.ts:10,12`), used by `Article.astro:14`, `PrevNext.astro:15,21`,
  `PostMeta.astro:16`, `categories/index.astro:24` and `SEO.astro:14`. There are two hard-coded
  links (`index.astro:17` `/contact`, `categories/[category].astro:35` `/categories`), and
  `Header.astro:7` `/` stays as it is.
- **Nothing else depends on the slashless form.** No post links to the site's own pages. The route
  uses `postSlug` (`[slug].astro`), and `check-urls.mjs` reads `expected-urls.txt`. Neither calls
  `postPath`.
- **Non-post canonicals are already right.** They use `Astro.url.pathname`, which is
  slash-terminated in a directory build, as the live `/contact/` canonical shows.
- **Label clash in `check-dist.mjs`.** It labels its assertions with 086's requirement numbers
  (R6–R13). 089's R4 and R7 would collide with those labels.
- **The textarea overflows at every width, not just on phones.** It's `width: 100%` plus padding,
  in `contact.astro`'s scoped style. So the overflow can be measured in a desktop-width browser.

- `src/lib/posts.ts`:
  - `postPath` returns `` `/${postSlug(post)}/` ``, and `categoryPath` returns
    `` `/categories/${kebabCase(category)}/` `` (R1).
  - `excerpt()` drops paragraphs before `plainText`. Split `body` on `/\n\s*\n/`, filter out the
    paragraphs that are link-only (`/^\[[^\]]*\]\([^)]*\)$/`) or wholly italic
    (`/^\*[^*][\s\S]*\*$/`), each trimmed, then join and run `plainText` as now (R7).
  - `timeToRead` keeps using the full body.
- `src/pages/index.astro:17`: `href="/contact/"`. `src/pages/categories/[category].astro:35`:
  `href="/categories/"` (R2).
- `src/pages/contact.astro`: add `box-sizing: border-box;` to the `form p textarea` rule (R6).
- `scripts/check-dist.mjs`: new assertions labelled `089-R4` and `089-R7`, so they don't clash with
  086's labels. The header comment changes to "one per requirement that a file can show (086's
  unprefixed, later changes prefixed)".
  - **089-R4:** on every page, every `href="/…"` whose last segment has no `.`, other than `/`,
    ends in `/`.
  - **089-R4:** every canonical ends in `/`, and its page's `og:url` equals it.
  - **089-R4:** every canonical is a `<loc>` in `dist/sitemap-0.xml`.
  - **089-R7:** `dist/index.html` contains neither `Github Project` nor `I first wrote`.
- `AGENTS.md` (R9): in the **URLs** bullet, add that `postPath` and `categoryPath` end in `/`, the
  form Netlify serves without a redirect, and that `check:dist` fails the build on an internal link
  or canonical without one.
- `.sdlc/work/inbox.md`: nothing now. Ship retires the two nits.

## Work order

1. **The URL fix:** `posts.ts` (helpers only), then the two hard-coded links. Build, then
   `check:urls` (15/15). Grep the canonicals in `dist`.
2. **The check, proven to fail first:** add the 089-R4 assertions. Temporarily revert `postPath`'s
   slash and rebuild. `check:dist` must FAIL on 089-R4. Restore the slash and rebuild; it must pass.
3. **The excerpt:** change `excerpt()` and add the 089-R7 assertion. Build, then compare the index
   excerpts before and after for all six posts: only the leading link and italic paragraphs go.
4. **The textarea.** Before the fix, measure in Chrome at desktop width on `npm run preview`:
   `textarea.getBoundingClientRect().right - textarea.parentElement.getBoundingClientRect().right`
   is greater than 0. After the fix, it must be ≤ 0.
5. **Docs:** add the `AGENTS.md` line.
6. **The full gate:** `npm run lint && npm run build && npm run check:urls && npm run check:dist`,
   and `git diff master -- blog/` empty (R8).

## Tests

- **R1, R2, R3, R4:** `check:dist`'s 089-R4 assertions, shown to fail with the slash removed in
  step 2.
- **R5:** `check:urls` 15/15 now. After deploy, `curl -sIL` both forms of each path in
  `expected-urls.txt` (manual, after push).
- **R6:** the Chrome measurement in step 4, and the owner's phone after deploy.
- **R7:** the 089-R7 assertion and the before/after excerpt comparison in step 3.
- **R8:** the `git diff` in step 6.
- **R9:** read the `AGENTS.md` diff at ship.

## Rollback

`git revert` the change commit. The site goes back to emitting the plain form. Both forms always
resolve, so nothing breaks either way, and search engines re-read the canonical on their next
crawl.
