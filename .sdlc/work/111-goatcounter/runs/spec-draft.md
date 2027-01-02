---
id: 111
slug: goatcounter
kind: spec
created: 2027-01-02
updated: 2027-01-02
---

# 111 — Add GoatCounter to count visits · spec

> Tier 2 only. Reads from intent.md; read by plan.md. If you can't write a testable requirement
> list, the intent isn't understood yet — go back to Stage 1 rather than designing around the fog.
> A requirement names a check that runs with no person present; one only a person runs goes in
> Verification.

Every page gets a few lines of inline script. On james.faeldon.com they load the blog's own copy of
GoatCounter's `count.js`, which reports the visit to `https://altcoder.goatcounter.com/count`.
Anywhere else they do nothing.

## Requirements

Checks marked `check:dist` are assertions in `scripts/check-dist.mjs`, labelled `111-R…`, and CI runs
them on every pull request. Checks marked `checks.md` run once, for this change.

**Counting**

- R1. Every page in `dist/` has the counter's inline script exactly once, carrying the host
  `james.faeldon.com` and the endpoint `https://altcoder.goatcounter.com/count`. `check:dist` fails
  if a page has none, has two, or has another host or endpoint.
- R2. Only the live site counts. `check:dist` runs the built inline script against a stand-in page
  for each host, and fails unless:
  - on `james.faeldon.com` it adds one script and nothing else: `async`, `src` of `/count.js`, and
    the endpoint in `data-goatcounter`;
  - on `deploy-preview-1--faeldon.netlify.app`, `faeldon.netlify.app`, `localhost` and `127.0.0.1` it
    adds nothing.
- R3. `/count.js` is served from the blog, and no page names GoatCounter's script host. `check:dist`
  fails if `dist/count.js` is missing or any page contains `gc.zgo.at`.
- R4. `public/count.js` is byte-identical to `public/count.js` in `arp242/goatcounter` at commit
  `c031008`, license header included. Check: `checks.md`, *Vendored copy*, which downloads that file
  and compares the two with `cmp`.

**Privacy**

- R5. The counter sets no cookie and stores nothing to track a visitor. `check:dist` fails if
  `dist/count.js` or the inline script contains `document.cookie`, or calls `setItem` for any key but
  `skipgc`, the key a visitor sets to opt out.
- R6. The footer of every page says "Visits are counted without cookies, using GoatCounter." It makes
  no claim about consent or the law. Check: `checks.md`, *Footer*, which looks for the line in every
  built page.

**The rules already there**

- R7. A page without an outline still fails `check:dist` if it ships any script besides JSON-LD and
  the counter. Check: `checks.md`, *Still fails*, which adds an unrelated inline script, then an
  unrelated external one, to `index.html` in a copy of `dist/`, and expects a failure each time.
- R8. Google Analytics and Metomic still fail `check:dist`: the `R11` assertion and its pattern don't
  change. Check: `checks.md`, *Still fails*, which adds a `googletagmanager` tag and then a `metomic`
  one to the copy, and expects `R11` to fail each time.
- R9. `npm run lint` passes with `public/count.js` left as upstream wrote it. `.prettierignore` and
  the `ignores` in `eslint.config.js` name that one file, and no wider pattern. Check:
  `npm run lint`, with R4 showing the file wasn't reformatted.
- R10. Nothing on the site depends on the counter. Under `src/`, only `config.ts` and
  `layouts/BaseLayout.astro` mention GoatCounter. Check: `checks.md`, *Nothing depends on it*, a
  search of `src/`. R2 covers the script being `async`.
- R11. `src/lib/posts.ts`, `public/sw.js`, `netlify.toml`, `.github/workflows/` and
  `scripts/expected-urls.txt` don't change, and `npm run check:urls` passes. Check: `checks.md`,
  *Untouched paths*, a `git diff --name-only` against `main`.

**Docs**

- R12. The docs describe the site as it now is. Check: `checks.md`, *Docs*, which looks for each new
  statement and confirms the old ones are gone.
  - `AGENTS.md`, *Client-side JavaScript*: names both scripts, and what `check:dist` now allows.
  - `AGENTS.md`, *Commands*: `check:dist` no longer promises "no analytics", but no Google Analytics
    or Metomic.
  - `AGENTS.md` also says that `public/count.js` is an unedited copy, which commit it came from, how
    to update it, and that Dependabot doesn't.
  - `README.md`: no longer says the outline's is the only script, and lists the GoatCounter code
    among what `src/config.ts` holds, so someone reusing the blog changes it.

## Design

**Assumptions checked in the code**

- All four page templates use `BaseLayout.astro`, so one tag there reaches every page.
- Each page's canonical link is built from `config.siteUrl` (`SEO.astro`), so on the live site its
  host is the page's own. `count.js` then reports the canonical path, giving each post one row under
  its slash URL.
- CI runs the same `npm run build` as Netlify, without Netlify's environment variables. A build that
  left the script out of previews would leave it out in CI too.
- `netlify.toml` sets no `Content-Security-Policy`, so nothing there blocks the inline script or the
  request to goatcounter.com.

**The pieces**

- **`src/config.ts`** gains `goatcounter: 'altcoder'`, the site code. It's public: it appears in every
  page.
- **`src/layouts/BaseLayout.astro`** gains the inline script, last in `<body>`, and the footer line,
  a `<span>` between the copyright and the links. The footer already wraps, so it needs no new
  styles.
- **`public/count.js`** is the vendored file. Astro copies it to `dist/count.js` untouched.
- **`scripts/check-dist.mjs`** gains the `111-R…` assertions. Its rule on scripts removes the one
  counter script from a page's HTML, then applies the existing test to what's left.
- **`.prettierignore`** and **`eslint.config.js`** each gain the one path.

The inline script, as a sketch:

```astro
<script is:inline data-host={new URL(config.siteUrl).hostname} data-endpoint={`https://${config.goatcounter}.goatcounter.com/count`}>
  // Only the live site counts visits: not a local build, a deploy preview or the netlify.app address.
  const { host, endpoint } = document.currentScript.dataset
  if (location.hostname === host) {
    const script = document.createElement('script')
    script.async = true
    script.src = '/count.js'
    script.dataset.goatcounter = endpoint
    document.head.append(script)
  }
</script>
```

The final form must declare nothing global, for example by wrapping the body in a block. `is:inline`
keeps Astro from bundling it, so it's the same on every page and `check:dist` can recognise it. The
values travel as data attributes because `document.currentScript` is available to an inline script,
and because lint then sees no undeclared names. `count.js` finds its endpoint by looking for a script
with `data-goatcounter`, which the added tag has.

R2's check takes the script out of `dist/index.html` and runs it with Node's built-in `node:vm`, with
small stand-ins for `location` and `document`. It needs no new dependency. The check spells out the
expected host and endpoint rather than reading them from `config.ts`, so a mistaken edit there fails.

**Edge cases**

- **GoatCounter is down, slow or blocked:** `count.js` sends the visit in the background and the page
  waits for nothing. The visit is lost.
- **`/count.js` is blocked or fails:** the page is the same without it. It comes from the same server
  as the page, so no outside server can hold up loading.
- **JavaScript is off:** the visit isn't counted. No tracking image is added for this.
- **The GoatCounter site doesn't exist yet:** visits are lost, and pages are unaffected.
- **A visitor opts out:** opening any live page at `#toggle-goatcounter` stores `skipgc` in that
  browser and stops counting it. James can use this to leave himself out.

**Limits.** Ad blockers stop some visits from being counted, so the totals run low. The copy of
`count.js` gets no fixes until someone updates it. GoatCounter says its `/count` endpoint will stay
compatible with old copies.

**Removing it.** Delete the inline script, the footer line, `public/count.js`, the config value, the
two ignore entries, the `111-R…` checks and the sentences in the docs. Nothing stays behind in
visitors' browsers except `skipgc`, for those who opted out.

**Boundaries**

- **Always:** keep `public/count.js` exactly as upstream wrote it, and count only on the host in
  `config.siteUrl`.
- **Ask first:** counting anything besides page views (clicks, events), changing the footer's
  wording, adding a `Content-Security-Policy`, or moving to another service or a self-hosted copy.
- **Never:** put a password or API token in this repo, set a cookie, add a consent banner, work
  around ad blockers, or say on the site that no consent is needed.

## Contracts touched

- **"`main` is production."** Landing this starts counting real visits within minutes. The change
  passes lint, build and both checks first, and lands through a pull request that needs the `build`
  check.
- **The `check:dist` rule in `AGENTS.md`** that a page with no outline ships no script. **This change
  loosens it**, as the intent asks, by exactly one script. R1 and R2 pin what that script is and does,
  and R7 shows that the rule still catches any other. It's described under *Architecture*, not
  *Invariants*, and R12 updates the text.
- **"Published URLs don't move."** No slug, title or redirect changes. `/count.js` is a new file
  address and replaces no page (R11).
- **"`public/sw.js` is a kill switch."** It's untouched, and `count.js` is a page script, not a
  service worker. The existing `R9` check covers the new file, since it reads every script in
  `dist/`.
- **The review's rule on third-party scripts** asks for a check on a real page load. That's in
  Verification, before and after landing.

## Alternatives rejected

- **Adding nothing, or using what's there.** The site is static files with no backend, and Netlify's
  free plan keeps one day of analytics. Nothing already there can be changed to give the numbers.
- **Building our own counter.** Good numbers need filtering of bots and referrer spam, counting
  visitors without cookies, and protection from flooding. It would also give a static site a
  database, a public endpoint and a dashboard to maintain.
- **Self-hosting GoatCounter.** It costs a monthly server bill, updates and backups, where the hosted
  service is free. It stays possible later, since GoatCounter's data can be exported and imported.
- **Cloudflare Web Analytics.** It keeps six months of history and samples it after a week, which
  hurts a low-traffic blog most.
- **PostHog and Mixpanel.** They're made for tracking use of an app, and are heavier than a blog
  needs.
- **Loading `count.js` from `gc.zgo.at`.** It would update itself, but outside code could then change
  on every page without review. The price of a copy is updating it by hand.
- **Leaving the script out of builds that aren't production.** CI's build would have no script, so
  the required check couldn't test it. `faeldon.netlify.app` serves the production build, so visits
  there would still count.
- **A plain `count.js` tag, with a second script setting `no_onload` on other hosts.** That's two
  scripts to allow instead of one, and if the second failed, previews would be counted.
- **Skipping the host check and filtering in the dashboard.** The reported path doesn't include the
  host, so preview visits would mix with real ones.
- **Dropping the "no script" rule from `check:dist`.** It's simpler, but the rule is what stops the
  next unplanned script from reaching every page.
- **A browser-testing dependency.** It would test a real page load in CI, but it's a large addition
  for one short script. `node:vm` covers the part that decides whether to count.

## Verification

**Run without a person**

```bash
npm run lint
npm run build
npm run check:urls
npm run check:dist
```

- `npm run lint` and `npm run build` finish with no errors.
- `check:urls` reports every published URL present or redirected.
- `check:dist` prints `ok` for each `111-R…` line and ends with `all checks passed`.
- Each `checks.md` section passes: *Vendored copy*, *Footer*, *Still fails*, *Nothing depends on it*,
  *Untouched paths* and *Docs*. *Vendored copy* needs network access. *Still fails* runs
  `scripts/check-dist.mjs` from a temporary folder holding the copy of `dist/`, and passes when that
  run exits with an error naming the expected check.

**Done by a person**

1. **Before landing, James creates the GoatCounter site** with the code `altcoder`. If the code has
   been taken, stop: the config and checks need another one. Landing first would lose visits, and
   someone else could claim the code and receive them.
2. **Before landing, open the deploy preview** on the home page, a post with an outline and a category
   page, with the browser's network panel open. Healthy: no request for `/count.js` or to
   goatcounter.com, no console errors, and the outline still marks the section being read. The footer
   reads well on a wide screen and a phone.
3. **After the deploy, open the same three pages on james.faeldon.com**, with ad blocking off.
   Healthy: each loads `/count.js` and sends one request to `altcoder.goatcounter.com/count` with the
   page's slash path. No cookie is set and no banner appears.
4. **Check the dashboard.** The three visits appear under their paths. It may leave out a browser
   driven by automation, so use an ordinary one.
5. **Block goatcounter.com and `/count.js` in the browser and reload a post.** Healthy: it looks and
   works the same.

