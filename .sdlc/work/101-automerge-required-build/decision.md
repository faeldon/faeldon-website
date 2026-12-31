DECISION: READY

**Why**

R1 to R9 are built, and each has a `checks.md` section or the lint gate behind it. All five reviewers passed round 2, and both changes kept from round 1 are made. The builder's evidence record shows all six acceptance checks passing, and the round 2 gate is green. The live GitHub behaviour is untested because it depends on two settings the spec has you switch on after landing. The new job is safe before then, since it waits for `build` itself.

**Open items**

No CHANGE is unresolved. Four low-value nits are recorded in `findings.md` as `minor`:
- F1 (code): a failed `gh pr view` turns the job red at once, without using the remaining tries.
- F2 (security): the loop sleeps 15 seconds after the fifth refusal, with no try left to wait for.
- F4 (test): the stand-in `gh` in `automerge-script` doesn't check the arguments of `pr view`.
- F6 (docs): `AGENTS.md` doesn't say that merges made by `automerge` start no CI run on `master`.

**Decisions to confirm**

None. There is no `decisions.md`, and no role raised a decision.

**What the person should see at the landing**

- SHOWN: `AGENTS.md` and `.sdlc/SDLC.md` describe `build` as required already — the reviewers found no ruleset and auto-merge off, so this becomes true only once you do the spec's Verification steps 2 and 3.
- SHOWN: factory landings will refuse between this landing and the ruleset going on — the spec expects this, because `pr_checks` names `build` before GitHub requires it.
- SHOWN: `automerge` merges directly instead of turning on auto-merge, as the intent worded it — the spec explains that GitHub refuses auto-merge once nothing blocks the pull request, and a direct merge is tied to the tested commit.
- SHOWN: a branch with no pull request no longer gets a CI run — this is the cost of having one `build` result per pull request.

**Checks only the person runs**

- PERSON: approve and run the `automerge-script` check at the landing; it needs `jq`, uses a stand-in `gh` and never reaches GitHub — the person landing the change
- PERSON: after landing, once no CI run is in progress, allow auto-merge and then create the `master` ruleset, with the commands in `spec.md` Verification steps 2 and 3 — a repo admin
- PERSON: confirm `sdlc.py pr-check` reports `auto-merge` and `required checks` as `met`, and that #99 shows `BLOCKED` (Verification steps 4 and 5) — a repo admin
- PERSON: land or recreate #98 as Verification step 6 describes, since its finished runs used the old job — a repo admin
- PERSON: on the next `/sdlc:close`, check that the pull request waits for `build` before merging; if it merges early, your admin bypass applied to auto-merge, so undo the settings — a repo admin
- PERSON: on the next admin push to `master`, check that it succeeds and git reports the rule as bypassed — a repo admin
- PERSON: on the next Monday with several Dependabot updates, check that patches and minors land with no comment and that majors and Actions updates stay open — a repo admin

**For the person at ship**

- **Look first at** the `automerge` job in `.github/workflows/ci.yml`. It is a sensitive path and the only CI job that can write to `master`. Check the author and update-type conditions, the two permissions, and the merge call with `sha="$HEAD"`.
- **Contract already approved:** "`master` is production" in `AGENTS.md`, under *Contracts touched* in `spec.md`. GitHub will now enforce `build` on pull requests. In return, two updates that each passed may land without being tested together, which `intent.md` records as resolved.
- **Existing limit, noted by security as Low:** `fetch-metadata` verifies only a Dependabot pull request's first commit. Someone with write access could add a commit and have it merged once `build` passes. The repo's only collaborator is an admin, so nobody gains anything today; revisit it if you add writers.
- **To undo:** delete the ruleset, turn auto-merge off, then `git revert` the commit. The settings go first, because the rule could refuse the old job's push.

**Release impact**

- IMPACT: none — only CI, process config and docs change; the published site is the same for its readers.

**Undone items**

None. There is no `notes.md`, so there is nothing to carry forward.
