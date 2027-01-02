---
id: 111
slug: goatcounter
tier: 2
impact: minor
stage: shipped
created: 2027-01-02
opened: 2027-01-02T08:15Z
updated: 2027-01-02
shipped: 2027-01-02
idea:
depends_on:
origin: self
---

# 111 — Add GoatCounter to count visits

> Stage 1: why this change is worth making, in its originator's words. Read by `/sdlc:spec` at
> Tier 2, or by plan mode at Tier 1; `/sdlc:status` counts the open questions not yet struck.

## Problem

James can't tell whether anyone reads the blog, which posts they read, or where they come from. He
asked on 2027-01-02 whether the site had any analytics, and it has none. The old Google Analytics
tag (`UA-141571270-1`) stopped recording when Google shut Universal Analytics down in 2023, and
change 086 removed it along with the Metomic cookie prompt. Nothing replaced them.

## Outcome

- James can open a GoatCounter dashboard and see page views by post, referrers and totals over
  time.
- A visit to the home page, a post or a category page on james.faeldon.com shows up there.
- Visitors get no cookies and no consent banner.
- `npm run check:dist` passes with GoatCounter's script on every page, and still fails on any other
  script on a page without an outline, and on Google Analytics or Metomic.
- Visits to a local build or a Netlify deploy preview are not counted.

## Adds or removes

Adds one third-party script to every page, and one exception to the `check:dist` rule that a page
without an outline ships no script. Nothing already there could do it: the site is static files
with no backend, and Netlify's free plan keeps one day of analytics.

## Affected

- **Area:** the shared layout and the checks on the built site.
- **Files & components:** `src/layouts/BaseLayout.astro`, `src/config.ts` (the site code),
  `scripts/check-dist.mjs`, `AGENTS.md` and `README.md`, which both describe the site's scripts.
- **Downstream:** every visitor, on every page; the required `build` check, which runs
  `check:dist`.
- **Contracts:** "`main` is production". No URL, slug, redirect or service worker changes.

## Constraints

- No cookies, and nothing stored in the visitor's browser to track them.
- Pages look and work the same when the script is blocked, slow or down.
- It uses the hosted service on goatcounter.com, on its free terms. James creates the account; no
  password or API token goes into this public repo.
- It can be removed by deleting the script tag and its check.
- The script is checked on a real page load, as `.sdlc/REVIEW.md` asks of third-party scripts.

Considered and turned down: building our own counter (a database, a public endpoint and a dashboard
to maintain), self-hosting GoatCounter (a monthly server bill, where the hosted one is free),
Cloudflare Web Analytics (six months of history, sampled after a week), and PostHog and Mixpanel
(made for tracking use of an app).

## Open questions

- ~~Which site code?~~ Resolved: `altcoder`. James created the account on 2027-01-02.
- ~~Should the footer say that the blog counts visits without cookies?~~ Resolved: yes, "Visits are
  counted without cookies, using GoatCounter." (R6).
- ~~Load `count.js` from GoatCounter's server, or serve a copy from the blog?~~ Resolved: a copy
  served from the blog, updated by hand (R3, R4).
