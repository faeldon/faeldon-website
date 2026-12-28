---
id: 091
slug: dependabot
tier: 1
impact: none
stage: shipped
created: 2026-12-28
opened: 2026-12-28T10:39Z
updated: 2026-12-28
shipped: 2026-12-28
idea:
depends_on:
origin: self
---

# 091 — Switch dependency updates from Renovate to Dependabot

> Stage 1: why this change is worth making, in its originator's words. Read by `/sdlc:spec` at
> Tier 2, or by plan mode at Tier 1; `/sdlc:status` counts the open questions not yet struck.

## Problem

Renovate stopped running around 2026-10-16. Its Dependency Dashboard (#73) was last updated then.
It never noticed the 2026-10-28 move onto Astro, and its PRs for Gatsby-era packages (#71, #74,
#77, #79, #83, #84, #85) are still open, for dependencies the site no longer has. Nothing updated
the packages for two months. By 2026-12-28 `astro` was still on 7.4.3 with 7.5.3 out, and the
Dependabot alerts had piled up to 15, two of them critical (the vite dev server and cross-spawn).
Those were fixed by hand in 05f62e5. `AGENTS.md` still says Renovate opens PRs on Monday mornings
and automerges the non-major ones, which hasn't been true since October.

Dependabot already runs here, but only as the alert scanner: there is no
`.github/dependabot.yml`, and its security updates are off. It is built into GitHub, it already
holds the alerts, and it needs no outside app with write access.

## Outcome

- `.github/dependabot.yml` opens update PRs every Monday morning for npm and for GitHub Actions,
  keeping the eslint, astro and fonts groups from `renovate.json`. Majors come as PRs of their
  own.
- Dependabot security updates are on, so each new alert gets a fix PR
  (`gh api repos/faeldon/faeldon-website/automated-security-fixes` shows `"enabled": true`).
- A Dependabot patch or minor PR merges itself only after CI has passed on it. A PR that fails
  CI, a major, or a PR from anyone else stays open.
- `renovate.json` is gone. The stale Renovate PRs and #73 are closed with a comment pointing to
  this change, and the dependency line in `AGENTS.md` describes Dependabot.

## Adds or removes

It removes Renovate's config and replaces it with Dependabot's. It adds one workflow, to do the
auto-merge that Renovate did and Dependabot can't do by itself. Without that workflow, every
patch PR would wait for a manual merge. That is the fallback if the workflow turns out not to be
worth the risk.

## Affected

- **Area:** repo automation (`.github/`) and the docs.
- **Files & components:** `.github/dependabot.yml` (new), a new auto-merge workflow under
  `.github/workflows/`, `renovate.json` (deleted), `AGENTS.md`, and the repo setting for
  Dependabot security updates.
- **Downstream:** the live site. An auto-merged PR lands on `master`, and Netlify deploys every
  push, so a merge that skipped CI would be tested for the first time in production.
- **Contracts:** "`master` is production" in `AGENTS.md`.

## Constraints

- Nothing merges to `master` unless CI (lint, build, `check:urls`, `check:dist`) passed on that
  exact commit.
- Majors never auto-merge. Astro and MDX majors are always Tier 2 here.
- Direct pushes to `master` keep working: Tier 0 posts, and the push `/sdlc:close` makes.
- The workflow's token has only the permissions it needs.

## Open questions

- ~~`master` has no branch protection, and auto-merge is off for the repo. `gh pr merge --auto`
  waits only for required checks, so with none set it would merge before CI. Requiring the check
  through branch protection would also apply to direct pushes. Should the merge come from a
  workflow that runs when CI finishes successfully on a Dependabot PR (`workflow_run`), or should
  `master` get protection with required checks?~~ Resolved: neither. An `automerge` job in
  `ci.yml`, `needs: build`, on Dependabot's `pull_request` runs, merging with
  `--match-head-commit` only when `master` is still the base the build tested. No branch
  protection, so direct pushes are unchanged.
- ~~How does that workflow tell a patch or minor from a major under `workflow_run`?
  `dependabot/fetch-metadata` reads the `pull_request` event, which this trigger doesn't have.~~ Resolved: the job runs on `pull_request`, so
  `dependabot/fetch-metadata` (pinned to v3.1.0's commit) gives the update type.
- ~~Which timezone counts as "Monday morning"? Renovate's "before 8am on Monday" had no timezone
  set, so it meant UTC, which is 4pm in Manila. The proposal is 06:00 Asia/Manila.~~ Resolved:
  06:00 Asia/Manila.

## Approach

Add `.github/dependabot.yml` with npm on a weekly schedule (Monday, 06:00 Asia/Manila) and three
groups limited to minor and patch updates, so each major comes alone: eslint (`eslint*`,
`@eslint/*`, `typescript-eslint`), astro (`astro`, `@astrojs/*`, `prettier-plugin-astro`,
`eslint-plugin-astro`) and fonts (`@fontsource/*`), plus github-actions weekly. Turn on
Dependabot security updates through the API. Add a workflow, triggered by `workflow_run` when CI
completes successfully, that merges the PR only if it comes from a `dependabot/` branch, was
opened by `dependabot[bot]`, and is not a major; the plan settles how it reads the update type.
Delete `renovate.json`, rewrite the Renovate line in `AGENTS.md`, and once the change lands, close
the stale Renovate PRs and #73 with a comment.
