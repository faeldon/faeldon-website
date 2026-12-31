---
id: 101
slug: automerge-required-build
tier: 2
impact: none
stage: shipped
created: 2026-12-31
opened: 2026-12-31T02:21Z
updated: 2026-12-31
shipped: 2026-12-31
idea:
depends_on:
origin: self
reworks: [091]
---

# 101 — Pull requests merge themselves once build passes

> Stage 1: why this change is worth making, in its originator's words. Read by `/sdlc:spec` at
> Tier 2, or by plan mode at Tier 1; `/sdlc:status` counts the open questions not yet struck.

## Problem

Since 2026-12-31 changes land through pull requests (`[git] land = "pr"`), but nothing connects
CI to the merge. `master` has no required checks and the repo doesn't allow auto-merge, so:

- **A change waits for a person.** `/sdlc:close` opens the pull request, then someone has to
  watch CI and click *Rebase and merge*. The button works before CI has finished, or after it has
  failed, and Netlify deploys whatever lands.
- **Dependabot's updates stall.** CI's `automerge` job (091) works around the missing check by
  fast-forwarding `master` to the commit it tested. When `master` has moved, it comments
  `@dependabot rebase` as `github-actions[bot]`. On 2026-12-28 Dependabot answered that on #96
  and #97 with "Sorry, only users with push access can use that command". #95 landed only after a
  person asked for the rebase, and #98 (prettier, a minor) is still open with `build` green. The
  job reports success each time.

## Outcome

- A pull request opened by `/sdlc:close` merges by rebase, with no click, once `build` passes.
- GitHub refuses to merge a pull request into `master` while `build` is failing or pending.
- Several Dependabot patch and minor npm updates opened together all land without a person
  commenting or merging. Majors and Actions updates still wait for one.
- An admin can still push to `master`: a blog post, or close's `yes, land it directly`.
- `sdlc.py pr-check` reports auto-merge as `met`.

## Adds or removes

Adds one rule on `master` (`build` is required, admins may bypass it) and one repo setting (*Allow
auto-merge*). It should remove more than it adds: with a required check, the `automerge` job no
longer needs its own fast-forward and rebase request, only to turn on auto-merge. Removing the job
instead would leave every patch update waiting for a person, the state 091 set out to end.

## Affected

- **Area:** repo automation and GitHub settings; no site code.
- **Files & components:** `.github/workflows/ci.yml` (the `automerge` job), the comments in
  `.github/dependabot.yml`, the Dependabot bullet in `AGENTS.md`, `.sdlc/SDLC.md` (path to users,
  majors), perhaps `.sdlc/config.toml`; on GitHub, a ruleset for `master` and *Allow auto-merge*.
- **Downstream:** james.faeldon.com, since every merge deploys. Dependabot's pull requests, and
  every later `/sdlc:close`.
- **Contracts:** "`master` is production" in `AGENTS.md`.

## Constraints

- Nothing merges through a pull request unless lint, build, `check:urls` and `check:dist` passed.
- Majors never merge themselves, nor does an update whose type can't be read.
- Admin pushes to `master` keep working.
- The new `automerge` job lands before the rule is switched on: the current one pushes to `master`
  with `GITHUB_TOKEN`, which the rule could refuse.
- The job's token gets only the permissions it needs, and it never runs a pull request's code.
- Squash merging and merge commits stay off.

## Open questions

- ~~091 landed only the exact commit CI tested. Must a pull request still be up to date with
  `master` to merge? Requiring it keeps that promise, but something then has to update the ones
  left behind. Not requiring it lets two updates land that were never tested together.~~ Resolved:
  no. Two updates that each passed may land without being tested together.
- ~~Would a merge queue settle that, by testing each one on the latest `master`? Is it available to
  this repo, and does it work with close's rebase auto-merge and admin pushes?~~ Resolved: not
  used. The repo should qualify, but whether it works for updates queued with CI's own token is
  unconfirmed.
- ~~CI runs `build` twice on a pull request, for the push and for the pull request, under one name.
  Which result does the required check read, and should one of the runs go?~~ Resolved: the
  branch-push run goes, so there is one `build` per pull request.
- ~~Should `[git] pr_checks` name `build`, so factory landings wait for it too?~~ Resolved: yes.
- A person's two `@dependabot rebase` comments on #98 went unanswered too. Is something else
  holding it?
