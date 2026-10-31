# 090 — Pay down the open inbox nits · plan

## Context

This change clears the three open inbox nits (`.sdlc/work/090-inbox-nits/intent.md`). The owner
chose to drop the heading hover icon.

- **2026-10-28-1.** Only the icon needs the unified Markdown processor, `@astrojs/markdown-remark`
  and `rehype-autolink-headings`.
- **2026-10-31-1.** The Homepage breadcrumb `@id` has no trailing slash.
- **2026-10-31-2.** The excerpt's italic-paragraph test is too broad.

**What reading the code settled:**

- **Heading ids.** Astro 7.4.3's default processor (`@astrojs/markdown-satteri`) makes them with
  `github-slugger`, the same library the current `rehypeHeadingIds` uses
  (`satteri-processor.js:71-99`).
  - It keeps an id that is already set.
  - Whether it extracts the heading text the same way is still unproven. The before/after
    comparison settles it.
- **Highlighting.** The default processor honours `markdown.shikiConfig` (theme, wrap, transformers)
  through `createHighlightFn` (`satteri-processor.js:172-204`). So `shikiConfig: { theme:
  'dark-plus' }` stays as it is, and both open questions in the intent resolve.
- **The `markdown-remark` package stays installed.** `@astrojs/markdown-remark` is also a dependency
  of `astro` and `@astrojs/mdx`, so only the direct entry in `package.json` goes.
  `rehype-autolink-headings` has no other dependents, so it leaves the lockfile.
- **Nothing else uses the icon.** No check in `check-dist.mjs` refers to `.anchor`. The only
  other use is the CSS in `src/pages/[slug].astro:71-88`.
- **The excerpt cases today.**
  - `blog/2026-10-29` has two italic paragraphs, its intro note and a caption. Both span several
    lines and contain no `*`.
  - `blog/2019-07-09` has a paragraph that starts `**TLDR**` and is not italic.
  - The new regex `/^\*[^*]+\*$/` still drops the first two and keeps the third. It keeps
    `*Note:* see this *here*`, because a `*` inside it fails `[^*]+`.

## Files to change

- **`astro.config.mjs`:**
  - Delete the `rehypeHeadingIds, unified` and `rehypeAutolinkHeadings` imports, `linkIcon`, and
    the `processor:` block and its comment.
  - Keep `markdown: { shikiConfig: { theme: 'dark-plus' } }`.
  - Add a one-line comment above `markdown` saying Astro's default processor makes the heading ids
    (`github-slugger`, as Gatsby did), so deep links hold.
- **`package.json` and `package-lock.json`:** run
  `npm uninstall @astrojs/markdown-remark rehype-autolink-headings`.
- **`src/pages/[slug].astro`:** delete the "Heading permalinks" CSS block (lines 71-88).
- **`src/components/SEO.astro:27`:** change `'@id': homeURL` to `` '@id': `${homeURL}/` ``.
- **`src/lib/posts.ts:35`:** in `isAside`, change the italic test to `/^\*[^*]+\*$/`. Update the
  comment above it to say "one italic span covering the whole paragraph".
- **`scripts/check-dist.mjs`:** add assertions labelled `090-R` in the file's existing style:
  - **Breadcrumbs:** on every page, every `"@id"` in the BreadcrumbList JSON-LD ends in `/`.
  - **Heading ids:** on every post page, every `<h2>` to `<h6>` inside `.post-content` has an
    `id`. That guards deep links against a later change of processor.
  - **No icon:** no page contains `class="anchor"`.
- **`AGENTS.md`:** rewrite the **Markdown** bullet: posts render with Astro's default processor;
  heading ids come from `github-slugger`, matching the Gatsby ids, so `#heading` links hold; there
  are no rehype plugins. Drop the sentence about `mdx()` ignoring plugins.
- **`.sdlc/work/090-inbox-nits/intent.md`:** strike the two open questions with what this plan
  found.

## Work order

1. **Baseline:** run `npm run build`, then save to the scratchpad every `<h1-6 id="…">` from
   `dist/*/index.html`, as `page id` lines, and the home page's excerpt `<p>`s.
2. **Remove the pipeline:** `astro.config.mjs`, `npm uninstall`, the `[slug].astro` CSS.
   Rebuild.
3. **Compare.**
   - The heading ids must be identical; `diff` the two lists.
   - `<pre class="astro-code` must still carry `dark-plus`'s background (`#1E1E1E`).
   - `check:dist` R7 (the static code block) must still pass.
   - **If any id differs, stop and bring it to the owner.** Don't work around it.
4. **Breadcrumb and excerpt:** make both edits, add the `090-R` assertions, and rebuild.
   - The home-page excerpts must match the baseline exactly.
   - Prove each new assertion fails first: revert the breadcrumb fix, see `090-R` fail, restore
     it.
5. **Docs:** the `AGENTS.md` bullet, and strike the intent's open questions.
6. **Full gate:** `npm run lint && npm run build && npm run check:urls && npm run check:dist`, and
   `git diff master -- blog/` empty.

## Verification

- **Heading ids and highlighting:** the baseline-versus-after `diff` (step 3), and a look at one
  post in `npm run preview` to see code colours unchanged and the icon gone.
- **Breadcrumb:** the `090-R` assertion, proven to fail without the fix.
- **Excerpt:** home-page excerpts byte-identical to the baseline.
  `node -e` on `isAside` regex cases: `*Note:* see this *here*` is kept, the 2026-10-29 note is
  dropped, and `**TLDR** …` is kept.
- CI's four commands pass.

## Rollback

`git revert` the change commit. It restores the icon and its packages; nothing else depends on
them.
