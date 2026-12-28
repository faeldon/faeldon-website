# Findings

> What a change's review found, one `## ` section a finding, committed with the change.
> `/sdlc:ship` writes it after every review; `By:` names who raised one: `fresh` for ship's
> fresh-context reviewer, `ship-security` and `ship-docs` for its further passes, and no line on
> ship's own.

Fresh review: ran, on the fixes since round 1
Security review: ran
Docs review: ran

## F1. [important] [correctness] The major-version guard merges when the update type is missing

The merge step runs whenever `update-type` isn't exactly `version-update:semver-major`, so an
empty `update-type` (a version fetch-metadata can't classify) merges and deploys, against the
intent's "Majors never auto-merge". The security and docs reviewers raised the same fault.

Evidence: .github/workflows/ci.yml:50
Class: a check that fails open on missing input; the diff's only update-type check
Disposition: fixed
Fix: allow only the two types wanted, `steps.meta.outputs.update-type == 'version-update:semver-patch' || steps.meta.outputs.update-type == 'version-update:semver-minor'`
By: fresh

## F2. [important] [contract] A compromised patch release reaches production with no one looking

Auto-merge plus deploy-on-push means a malicious patch or minor release (the 2025 chalk/debug
and Shai-Hulud compromises shipped that way) is live within minutes of Dependabot seeing it. Its
install scripts run inside `build`, so CI can't stop it. Releases like these are usually pulled
within hours to days.

Evidence: .github/dependabot.yml:5-13, .github/dependabot.yml:25-31, .github/workflows/ci.yml:50-65
Class: supply-chain trust in upstream releases; both ecosystems
Disposition: fixed
Fix: add `cooldown: { default-days: 5 }` to both update entries (version updates only; security fixes still come at once), and say so in AGENTS.md's Dependabot bullet
By: ship-security

## F3. [important] [correctness] The concurrency group cancels queued automerge jobs, so PRs stall

A concurrency group keeps one running and one pending job; a third cancels the pending one, even
with `cancel-in-progress: false`. On a Monday with three or more PRs, some automerge jobs are
cancelled, and nothing merges those PRs or asks for a rebase. It fails safe, but contradicts the
plan's "merge one after another" and AGENTS.md's "asks Dependabot to rebase instead". The fresh
reviewer raised it too.

Evidence: .github/workflows/ci.yml:44-46
Class: a serialisation that assumes an unbounded queue
Disposition: fixed
Fix: drop the concurrency group, the `base` step and the `tested_base` output, and land the exact commit CI tested by fast-forwarding master to it: `gh api -X PATCH "repos/$REPO/git/refs/heads/$BASE" -f sha="$TESTED" -F force=false`, with `TESTED: ${{ github.sha }}` (the PR's merge commit). GitHub refuses the update when master has moved, which then posts `@dependabot rebase`. Two jobs can no longer both land. The cost is a merge commit on master in place of a squash; AGENTS.md says so

## F4. [nit] [correctness] A non-major GitHub Actions bump fails the merge: `GITHUB_TOKEN` can't change workflow files

Every github-actions PR edits `.github/workflows/ci.yml`, and `GITHUB_TOKEN` can't hold the
`workflows` permission, so landing one is refused and the job goes red. The SHA-pinned
fetch-metadata will get patch and minor bumps. The fresh reviewer raised it too.

Evidence: .github/dependabot.yml:25, .github/workflows/ci.yml:49
Class: a token-scope gap on the only write path
Disposition: fixed
Fix: add `steps.meta.outputs.package-ecosystem != 'github_actions'` to the merge step's condition, and say in AGENTS.md that Actions bumps wait for a person

## F5. [nit] [correctness] `eslint-*` takes `eslint-plugin-astro` into the eslint group

Dependabot puts a dependency in the first group it matches, so `eslint-plugin-astro` lands in
`eslint` and its `astro` entry never matches; Renovate's later rule put it with astro, the
grouping the intent keeps. The fresh reviewer raised it too.

Evidence: .github/dependabot.yml:16, .github/dependabot.yml:19
Class: a precedence change the diff doesn't state
Disposition: fixed
Fix: list the eslint group's packages exactly: `eslint`, `@eslint/*`, `typescript-eslint`

## F6. [nit] [context] SDLC.md:35 runs past the file's line width

The rewritten bullet is about 120 characters where the file wraps near 100, and Prettier skips
`.sdlc/`. The fresh and docs reviewers raised it too.

Evidence: .sdlc/SDLC.md:35
Class: formatting no formatter covers
Disposition: fixed
Fix: rewrap after "Dependabot's majors unmerged on", with "purpose. They touch every page and the content collection." on the next line

## F7. [nit] [correctness] Every failure of the fast-forward reads as "master moved", and the job stays green

The `else` branch takes any non-zero exit from the ref update as a moved master: a 403, a future
ruleset, a 5xx or a rate limit all post `@dependabot rebase` and exit 0. If the automerge breaks
for good, its check stays green and nothing tells anyone, where the old `gh pr merge` failed red.

Evidence: .github/workflows/ci.yml:53-58
Class: an error swallowed, a failure read as the expected case; the job's only write
Disposition: recorded
By: fresh

## F8. [nit] [correctness] The fast-forward lands a PR closed or superseded while its build ran

`gh pr merge --match-head-commit` refused a closed PR or one whose head moved; the ref update
checks only master. A PR a person closes or ignores during the build still lands. What lands is
still the tested commit, so "master is production" holds, but a rejection in that window no
longer stops it.

Evidence: .github/workflows/ci.yml:53
Class: a precondition the old merge enforced and the new write doesn't
Disposition: recorded
By: fresh

## F9. [nit] [context] plan.md's design and Verification still describe the squash merge

plan.md's settled questions, Changes and Verification name the `base` step, the concurrency
group and `--match-head-commit`, which F3's fix removed; the Verification step would send someone
looking for log lines that no longer exist. Its "Found while building" note records the change.

Evidence: .sdlc/work/091-dependabot/plan.md:90
Class: an artifact left describing the design before the review's fix
Disposition: recorded
By: fresh
