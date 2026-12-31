# Findings

> What a change's review found, one `## ` section a finding, committed with the change.
> `/sdlc:ship` writes it after every review, and the factory's `carry`, and its landing's rounds,
> write their agents' findings into it; `By:` names who raised one: `fresh` for ship's
> fresh-context reviewer, a factory role (`code`, `test`, …) for an agent, and no line on ship's
> own. A rerun keeps each id, marks one the diff no longer shows `fixed`, and never raises again
> one the person answered `wrong`, `intentional` or `minor`; an agent's `wrong` is its arbiter's,
> never the person's, and the same fault worded differently is one more. `sdlc.py` reads each
> heading and its `Evidence:`, `Class:`, `Disposition:`, `Reason:`, `By:` and `Fix:` lines, counts
> ship's own alone into the `Sdlc-Findings` trailer (its `agents=` says how many it left out),
> words ship's question from the ones proposed `fix`, and `ship` refuses while one is still `open`
> or `fix`. On a diff that touches a sensitive path, this note also says `Fresh review: ran`, or
> `Fresh review: skipped, <why>`. Each of ship's further passes that applies says the same on a
> line of its own: `Security review:`, `Behaviour check:`, `UI review:` and `UX review:`, and
> their findings' `By:` is `ship-security`, `ship-behaviour`, `ship-ui` or `ship-ux`, counted as
> ship's own (`passes=` says how many). A behaviour check that ran ends the file with an
> `## Evidence` section: each command on a `$ ` line, then the tail of its output.

Fresh review: skipped, the factory's rounds stand in

## F1. [nit] [correctness] the step runs under `bash -e`, so a single transient failure of `gh pr view` in `now=$(…)` ends the job at once, without the remaining tries.

.github/workflows/ci.yml:53: the step runs under `bash -e`, so a single transient failure of `gh pr view` in `now=$(…)` ends the job at once, without the remaining tries. It turns red and lands nothing, so this is safe, but that update then waits for a rerun. Handling a failed read as a failed try (sleep, then `continue`) would fix it.

Evidence: .github/workflows/ci.yml:53
Class: code review, round 1
Disposition: minor
Reason: weighed low value: below the factory's filing bar
By: code

## F2. [nit] [contract] the loop sleeps 15 seconds after the fifth refusal too, before failing, with no further try to wait for

.github/workflows/ci.yml:62: the loop sleeps 15 seconds after the fifth refusal too, before failing, with no further try to wait for

Evidence: .github/workflows/ci.yml:62
Class: security review, round 1
Disposition: minor
Reason: weighed low value: below the factory's filing bar
By: security

## F3. [important] [correctness] `one-build` still passes with the `npm ci` or `check:urls` step commented out, so it can't catch R1's "a step is missing" for those two.

.sdlc/work/101-automerge-required-build/checks.md: `one-build` still passes with the `npm ci` or `check:urls` step commented out, so it can't catch R1's "a step is missing" for those two. The pattern before `check:urls` (`#([^-]|[[:space:]])*- run:`) can run from the comment on `ci.yml` line 23 through a `# ` in front of `- run: npm run check:urls`. The pattern starting `[-] run: npm ci` has nothing before it, so `# - run: npm ci` matches too. Keep the existing lines and add a whole-line match for each step, e.g. `grep -qxF '      - run: npm ci' .github/workflows/ci.yml` and `grep -qxF '      - run: npm run check:urls' .github/workflows/ci.yml`, and likewise for `lint`, `build` and `check:dist`.

Evidence: .sdlc/work/101-automerge-required-build/checks.md
Class: test review, round 1
Disposition: fixed
By: test

## F4. [nit] [correctness] the stand-in `gh` answers any `pr view` without looking at the PR number, `--repo` or the `--json` fields, so a step that read the wrong PR or left out `headRefOid` would still pass `automerge-script`; have it fail unless the call matches the expected arguments

.sdlc/work/101-automerge-required-build/checks.md:54: the stand-in `gh` answers any `pr view` without looking at the PR number, `--repo` or the `--json` fields, so a step that read the wrong PR or left out `headRefOid` would still pass `automerge-script`; have it fail unless the call matches the expected arguments

Evidence: .sdlc/work/101-automerge-required-build/checks.md:54
Class: test review, round 1
Disposition: minor
Reason: weighed low value: below the factory's filing bar
By: test

## F5. [important] [context] it says "A pull request merges itself by rebase once the required `build` check passes", but that isn't true of every pull request.

.sdlc/SDLC.md:76: it says "A pull request merges itself by rebase once the required `build` check passes", but that isn't true of every pull request. Dependabot's majors and Actions updates stay open with `build` green (`ci.yml`'s `automerge` conditions, and `AGENTS.md`'s Dependabot bullet). A pull request merges itself only when something asks for it: `/sdlc:close` turns on auto-merge, and `automerge` merges Dependabot's npm patches and minors. A ruleset only blocks a merge and never performs one. Edit to: "A pull request that `/sdlc:close` opens merges itself by rebase once the required `build` check passes." Leave the two sentences after it as they are. Make the same narrowing in the `land` comment at `.sdlc/config.toml:26-27` ("pull requests on GitHub, which merge themselves").

Evidence: .sdlc/SDLC.md:76
Class: docs review, round 1
Disposition: fixed
By: docs

## F6. [nit] [context] "every push to `master`" leaves out that merges `automerge` makes with `GITHUB_TOKEN` start no CI run on `master`, as `spec.md` says under Design.

AGENTS.md:23: "every push to `master`" leaves out that merges `automerge` makes with `GITHUB_TOKEN` start no CI run on `master`, as `spec.md` says under Design. A reader could expect each Dependabot merge to be re-checked there; a half sentence would settle it.

Evidence: AGENTS.md:23
Class: docs review, round 1
Disposition: minor
Reason: weighed low value: below the factory's filing bar
By: docs
