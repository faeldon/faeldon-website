---
id: 101
slug: automerge-required-build
kind: spec
created: 2026-12-31
updated: 2026-12-31
---

# 101 — Pull requests merge themselves once build passes · spec

> Tier 2 only. Reads from intent.md; read by plan.md. If you can't write a testable requirement
> list, the intent isn't understood yet — go back to Stage 1 rather than designing around the fog.
> A requirement names a check that runs with no person present; one only a person runs goes in
> Verification.

## Requirements

Nits taken in: 2026-12-28-1, 2026-12-28-2

The repo has no unit tests, and only an edit to `ci.yml`, the config or the docs could break these.
So each is a section of this change's `checks.md`, named in brackets, or an existing command. What
depends on GitHub's settings is in **Verification**, as the person's.

R1. **One `build` per pull request.** `ci.yml` runs on `pull_request`, unfiltered, and on `push` to
`master` only. The job is still named `build` and still runs `npm ci`, lint, build, `check:urls`
and `check:dist`. [`one-build`: parses `ci.yml`, and fails if `push` has no `branches: [master]`,
the job is renamed or a step is missing.]

R2. **Only Dependabot's npm patch and minor updates land themselves, and only after `build`
passed.** `automerge` keeps `needs: build`, its `dependabot[bot]` author condition, and the step
condition on `npm_and_yarn` with `semver-patch` or `semver-minor`. A major, an Actions update or an
update type that can't be read matches nothing and waits for a person. [`automerge-scope`: parses
the job, and fails if `needs` or any of those conditions is gone, or another update type is named.]

R3. **The job lands exactly the commit it judged, by rebase.** It asks GitHub to merge the pull
request with `merge_method=rebase` and `sha` set to the head commit from the run's event. A refusal
is retried, up to five tries in all, so a `master` that moved a moment ago doesn't strand the
update. [`automerge-script`: runs the step's own script, taken from `ci.yml`, with stand-in `gh`
and `sleep` commands. It fails if the method or `sha` is missing, or if one refusal followed by a
success doesn't exit 0.]

R4. **A merge GitHub keeps refusing turns the job red** (nit 2026-12-28-1). After the fifth refusal
the job exits non-zero and GitHub's own message is in the log. [`automerge-script`: fails if five
refusals exit 0, or the refusal's text isn't printed.]

R5. **A pull request closed, superseded or pushed to while its build ran is not landed**
(nit 2026-12-28-2). Before each try the job reads the pull request. Unless it is open with its head
still at the judged commit, the job says so, asks for no merge and exits 0. [`automerge-script`:
fails if a closed pull request, or one with another head, gets a merge call or a non-zero exit.]

R6. **The job can do no more than that.** Its permissions are `contents: write` and
`pull-requests: read`. It has no checkout, no write to `git/refs`, and no `@dependabot` comment.
[`automerge-limits`: fails on any other permission, on `actions/checkout` in the job, or on
`git/refs` or `@dependabot` in `ci.yml`.]

R7. **Factory landings wait for `build` too.** `.sdlc/config.toml` sets `pr_checks = ["build"]`
under `[git]`; `land = "pr"` and `direct = "admin"` stay. [`pr-checks`: fails if any of the three
differs.]

R8. **The docs say what now happens.** [`docs`: fails if `AGENTS.md` still says `fast-forward`, or
doesn't name the required `build` check; or if `.sdlc/SDLC.md`'s path to users doesn't say `build`
is required.] The edits:

- `AGENTS.md`, *Commands*: CI runs on every pull request and every push to `master`.
- `AGENTS.md`, Dependabot bullet: `automerge` merges by rebase once `build` passes, and Dependabot
  rebases a conflicting one itself.
- `AGENTS.md`, the `master` invariant: a ruleset requires `build` before a pull request merges;
  admins may bypass it.
- `.sdlc/SDLC.md`, *The path to users*: a pull request merges itself once the required `build`
  passes; an admin's direct push deploys without waiting for it.
- Comments in `.github/dependabot.yml`, `.sdlc/config.toml` (`land`) and `ci.yml` (`automerge`).

R9. **The gate passes:** `npm run lint`, whose `prettier --check .` covers the edited YAML.

## Design

**What was checked.** In the repo: `build` is the only CI job that tests anything, and `automerge`
is the only thing that writes to `master` from CI. In the process tooling: `/sdlc:close` turns on
auto-merge by rebase for a named head commit, and GitHub refuses that when nothing blocks the pull
request, so close needs a required check. `sdlc.py pr-check` reads required checks from rulesets.
How GitHub itself behaves is from general knowledge, not tested here. **Verification** covers the
parts this rests on.

**Three pieces.**

1. **A ruleset on `master`** requires the check `build` from the GitHub Actions app (id 15368), so
   no other app's check of that name counts. Repository admins may always bypass it. It doesn't
   require a branch to be up to date.
2. ***Allow auto-merge*** is switched on. `/sdlc:close` already asks for it, so close needs no
   change.
3. **`ci.yml`** gets the narrower `push` trigger and a new `automerge` step.

**One `build` result.** Today a pull request's head gets two checks named `build`: one from the
branch push, one from the pull request. Dropping the branch run leaves the one that tests the pull
request merged into `master`, which is the better test. The cost is that a branch with no pull
request gets no CI.

**The `automerge` step.** The `fetch-metadata` step and both conditions stay. The script becomes,
with `HEAD` from `github.event.pull_request.head.sha`:

```sh
for try in 1 2 3 4 5; do
  now=$(gh pr view "$PR" --repo "$REPO" --json state,headRefOid --jq '.state + " " + .headRefOid')
  if [ "$now" != "OPEN $HEAD" ]; then
    echo "#$PR is now $now, not OPEN $HEAD: nothing to land."
    exit 0
  fi
  if gh api -X PUT "repos/$REPO/pulls/$PR/merge" -f merge_method=rebase -f sha="$HEAD"; then
    echo "#$PR merged by rebase at $HEAD."
    exit 0
  fi
  sleep 15
done
echo "::error::GitHub refused to merge #$PR five times; its reason is above."
exit 1
```

It merges rather than turning on auto-merge, which is a small departure from the intent's wording.
The job already runs after `build`, when nothing blocks the pull request, and that is when GitHub
refuses auto-merge. *Alternatives rejected* has the rest.

**Several updates at once.** Each merges when its own `build` passes, even if `master` has moved.
If two conflict, GitHub refuses the second and its job goes red. Dependabot rebases a conflicting
pull request itself, and that push starts a new run, which lands it. No comment is needed.

**What this gives up.** 091 landed only the exact commit CI tested. Now two updates that each
passed can land without having been tested together:

- Netlify runs `npm run build` on every push and keeps the old site if it fails, so a combination
  that doesn't build is never published.
- One that builds but breaks lint, `check:urls` or `check:dist` would be published. The next CI run
  would show it.
- Merges made with `GITHUB_TOKEN` start no CI run on `master`, as is already true today, so that
  next run is the next pull request's or a person's push.

**Admins.** GitHub has no bypass for pushes alone. An admin can push to `master`, and can also
override a red `build` on a pull request by choosing to. Nobody else can, and neither can the
`automerge` job.

**Order.** The new job is safe with neither setting on, because it waits for `build` itself. So
this change lands first and the settings follow. Between the two, `sdlc.py pr-check` reports
`required checks` as `unmet` and factory landings refuse, which is correct.

## Contracts touched

- **"`master` is production … it must lint, build and pass both checks."** Strengthened for pull
  requests: GitHub now enforces it. **Weakened in one way:** the checks passed on each pull request
  merged with `master` as it was when CI ran, not always on the exact commit that lands. This is
  the first question for the person. Admin pushes stay outside it, as today.
- **"Published URLs don't move", the contact form, `public/sw.js`.** No site code changes.
  `check:urls` and `check:dist` stay in the required job, so a pull request that breaks what they
  assert can't merge without an admin's override.
- **Sensitive path.** `.github/workflows/` is under `[review] sensitive`, so ship gives this change
  its deep review.

## Alternatives rejected

- **Require branches to be up to date.** It keeps 091's promise, but every merge leaves the other
  pull requests behind and something must update them. A branch updated with `GITHUB_TOKEN` starts
  no CI run, so its `build` would never report. It would take a stored personal token or a GitHub
  App, more to guard than the risk it removes on this site.
- **A merge queue.** It tests each pull request on the latest `master`, and GitHub offers it to
  public repos owned by an organisation, so this one should qualify. It needs a `merge_group`
  trigger and a second build per merge. It is also unconfirmed that an entry queued with
  `GITHUB_TOKEN` starts that build; if it doesn't, Dependabot's updates stall again. It is the
  upgrade to try if untested combinations ever cause trouble.
- **`automerge` turning on auto-merge, before or after `build`.** After `build`, GitHub refuses it.
  Before, it works only while the ruleset exists, and it can stay on through later pushes, so a
  commit the job never judged could merge. It also needs `pull-requests: write`.
- **Removing the `automerge` job.** The larger subtraction, but every patch update would wait for a
  person, which 091 set out to end. Its fast-forward and rebase request do go.
- **Keeping the fast-forward.** The ruleset could refuse it, and it is what stalls when `master`
  moves.
- **Keeping both `build` runs.** Two results under one required name are ambiguous, and the branch
  run tests the less useful commit.
- **Requiring Netlify's checks.** The person named `build` alone.
- **Classic branch protection.** A ruleset names its bypass explicitly, and anyone who can read the
  repo can read it.
- **Committing the ruleset as a file.** Nothing would apply it, so it could drift from GitHub
  unnoticed. The command is below, and `AGENTS.md` states the rule.

## Verification

**With no person present**, from the worktree:

- `npm run lint` exits 0.
- `npm run build && npm run check:urls && npm run check:dist` exits 0, with no `FAIL` line.
- Every section of `checks.md` exits 0.

**The person's, as a repo admin, in this order:**

1. Land this change. Auto-merge isn't on yet, so close leaves the merge to you: wait for `build`
   to pass, then *Rebase and merge*.
2. Once no CI run is in progress (`gh run list --status in_progress` lists none), allow auto-merge:

   ```sh
   gh api -X PATCH repos/faeldon/faeldon-website -F allow_auto_merge=true --jq .allow_auto_merge
   ```

   It prints `true`.
3. Create the ruleset (`actor_id` 5 is GitHub's repository admin role):

   ```sh
   gh api -X POST repos/faeldon/faeldon-website/rulesets --input - <<'JSON'
   {
     "name": "master requires build",
     "target": "branch",
     "enforcement": "active",
     "conditions": { "ref_name": { "include": ["refs/heads/master"], "exclude": [] } },
     "bypass_actors": [
       { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "always" }
     ],
     "rules": [
       {
         "type": "required_status_checks",
         "parameters": {
           "strict_required_status_checks_policy": false,
           "required_status_checks": [{ "context": "build", "integration_id": 15368 }]
         }
       }
     ]
   }
   JSON
   ```

   Note the `id` it returns. `gh api repos/faeldon/faeldon-website/rulesets/<id>` then shows
   `"enforcement": "active"` and `"current_user_can_bypass": "always"`.
4. `sdlc.py pr-check` reports `auto-merge` and `required checks` as `met`.
5. `gh pr view 99 --json mergeStateStatus` says `BLOCKED`: the TypeScript major fails `build`.
6. For #98, run `gh pr view 98 --json state,mergeable,mergeStateStatus`. Its finished runs used the
   old job, so it needs one push from you:
   - `MERGEABLE`: `gh pr merge 98 --rebase`.
   - `CONFLICTING`: comment `@dependabot recreate`. If that goes unanswered too, read Dependabot's
     log under *Insights → Dependency graph → Dependabot*.

**Watched on first real use:**

- The next `/sdlc:close` reports auto-merge on. The pull request stays open while `build` runs, then
  merges by rebase with no click. If it merges before `build` finishes, undo the settings: that
  would mean GitHub applied your admin bypass to auto-merge.
- The next admin push to `master` succeeds, and git prints that rule violations were bypassed.
- The next Monday with several Dependabot updates: every patch and minor lands with no comment from
  a person, and majors and Actions updates stay open.

**To undo**, settings first, since the old job's push could be refused by the rule:

1. `gh api -X DELETE repos/faeldon/faeldon-website/rulesets/<id>`
2. `gh api -X PATCH repos/faeldon/faeldon-website -F allow_auto_merge=false`
3. `git revert <sha>`, which restores the old job and unsets `pr_checks`.

**Boundaries.**

- **Always:** `build` passes before the `automerge` job merges anything, and only at the commit it
  judged.
- **Ask first:** changing either GitHub setting, adding another required check, or storing a token.
- **Never:** merge a major by itself, run a pull request's code in the job that can write, or turn
  on squash merging or merge commits.

