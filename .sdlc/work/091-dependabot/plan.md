# 091 — Switch dependency updates from Renovate to Dependabot

## Context

Renovate stopped running around 2026-10-16. It never noticed the Astro replatform, it left its
Gatsby-era PRs open, and it let 15 Dependabot alerts pile up. Those alerts were fixed by hand in
05f62e5. Dependabot is already on as an alert scanner, but it opens no PRs. The intent
(`.sdlc/work/091-dependabot/intent.md`, issue #91) asks for these, all through this change:

- Dependabot version and security updates, with Renovate's groups carried over.
- Auto-merge of patch and minor updates, but only once CI has passed.
- Renovate removed.

## How the intent's open questions are settled

1. **No branch protection.** The auto-merge runs as a second job in `ci.yml`, with `needs: build`.
   It runs only on Dependabot's `pull_request` runs. A required status check would also have
   applied to direct pushes to `master`, so protection is not used. Because the job needs `build`,
   it can only merge after lint, build, `check:urls` and `check:dist` have all passed in that same
   run.
2. **Reading the update type.** This is a `pull_request` run, so `dependabot/fetch-metadata` works
   as documented and gives `update-type`. The `workflow_run` trigger isn't needed. A
   `version-update:semver-major` update is never merged.
3. **Timezone.** Monday at 06:00 Asia/Manila, as the intent proposed. Struck in the intent.

Two more checks keep "tested on that exact commit" true:

- **Head commit.** The merge uses `gh pr merge --squash --match-head-commit <head sha>`, so
  anything pushed after CI started makes the merge fail.
- **Base commit.** A `pull_request` run tests the PR merged into `master` as `master` was at that
  moment. The `build` job records that base: the merge commit's first parent, read with
  `git cat-file -p HEAD`, since the checkout is shallow. The merge job compares it with the current
  tip of `master`. If `master` has moved, it doesn't merge. It comments `@dependabot rebase`
  instead, which re-runs CI on the new base and comes back through the same job.
- **One merge at a time.** `concurrency: dependabot-automerge` (not cancelling) makes Monday's
  several PRs merge one after another, each re-tested on the `master` the previous one left.

## Changes

- **`.github/dependabot.yml`** (new), `version: 2`.
  - npm, in `/`: weekly on Monday at 06:00 Asia/Manila, `versioning-strategy: increase` (Renovate's
    `rangeStrategy: bump`), `open-pull-requests-limit: 10`.
  - Three groups, each with `update-types: [minor, patch]` so a major arrives alone:
    - `eslint`: `eslint`, `eslint-*`, `@eslint/*`, `typescript-eslint`
    - `astro`: `astro`, `@astrojs/*`, `prettier-plugin-astro`, `eslint-plugin-astro`
    - `fonts`: `@fontsource/*`
  - github-actions, in `/`: weekly on the same schedule.
- **`.github/workflows/ci.yml`**
  - `build` keeps its steps and its read-only token. It gains one step, run only for a PR, that
    writes the tested base SHA to a job output.
  - A new `automerge` job:
    - Runs when `needs: build`, `github.event_name == 'pull_request'` and
      `github.event.pull_request.user.login == 'dependabot[bot]'`.
    - Job-level `permissions: contents: write, pull-requests: write`. Nothing else in the workflow
      gets write access.
    - Uses `dependabot/fetch-metadata`, pinned to the v3.1.0 commit
      `25dd0e34f4fe68f24cc83900b1fe3fe149efef98`, because the job holds a write token.
    - Has the base check above, then `gh pr merge` for anything that isn't a major.
    - It never checks out or runs the PR's code.
- **`renovate.json`**: deleted.
- **`AGENTS.md:48`**: the Renovate bullet becomes Dependabot. It says Dependabot opens PRs on
  Monday mornings, CI's `automerge` job merges patch and minor ones once the build passes on the
  current `master`, and majors wait for a person.
- **`.sdlc/SDLC.md:35` and `:76`**: the two Renovate mentions say Dependabot, with the same meaning.
  Majors are left unmerged on purpose, and non-major PRs deploy without going through this process.

## After it lands (outward, after `/sdlc:close` pushes `master`)

- Turn on security updates: `gh api -X PUT repos/faeldon/faeldon-website/automated-security-fixes`.
- Close the Renovate PRs #71, #74, #77, #79, #83, #84 and #85, and issue #73, each with a comment
  pointing to #91.
- James uninstalls the Renovate GitHub app. Until then it could see no `renovate.json` and open an
  onboarding PR.
- Expect Dependabot to open its first PRs soon after the config lands, for the packages behind
  today (eslint, prettier, @astrojs/*, globals and others). Each one that passes CI merges and
  deploys.

## Verification

- Before ship, the gate and the slow check: `npm run lint`, `npm run build`,
  `npm run check:urls`, `npm run check:dist`. Prettier covers the YAML files.
- Before landing:
  - Validate the YAML with `npx --yes yaml-lint` or a Python `yaml.safe_load` of both files.
  - Read the diff for the `if:` conditions and the permissions.
  - Push the branch so CI runs on it. The `automerge` job must show as skipped, since the actor
    isn't Dependabot.
- After landing:
  - `gh api repos/faeldon/faeldon-website/automated-security-fixes` shows `"enabled": true`.
  - The first Dependabot PRs appear, CI passes on them, and `automerge` merges a patch or minor
    one. Check one run's log for the base check and the `--match-head-commit` merge.
  - Any major PR stays open.

## Found while building

- `ci.yml` also gains a workflow-level `permissions: contents: read`, so `build` runs with a
  read-only token whatever the repo's default is; only `automerge` raises it.
- Whether Dependabot obeys an `@dependabot rebase` comment posted by `github-actions[bot]` with
  `GITHUB_TOKEN` isn't documented either way. If it doesn't, a PR whose base moved stays open,
  which fails safe (nothing untested lands), and needs a person's `@dependabot rebase`. Check on
  the first Monday with more than one PR.
- The review changed the merge (F3 in `findings.md`): no concurrency group, no `base` step and no
  squash. The job fast-forwards `master` to `github.sha`, the merge commit the build tested, and
  GitHub refuses that when `master` has moved. It also limits the merge to npm patch and minor
  updates (F1, F4), and both ecosystems get a five-day cooldown (F2).
