VERDICT: CHANGES

- CHANGE: .sdlc/work/101-automerge-required-build/checks.md: `one-build` still passes with the `npm ci` or `check:urls` step commented out, so it can't catch R1's "a step is missing" for those two. The pattern before `check:urls` (`#([^-]|[[:space:]])*- run:`) can run from the comment on `ci.yml` line 23 through a `# ` in front of `- run: npm run check:urls`. The pattern starting `[-] run: npm ci` has nothing before it, so `# - run: npm ci` matches too. Keep the existing lines and add a whole-line match for each step, e.g. `grep -qxF '      - run: npm ci' .github/workflows/ci.yml` and `grep -qxF '      - run: npm run check:urls' .github/workflows/ci.yml`, and likewise for `lint`, `build` and `check:dist`.

## Notes

- NIT: .sdlc/work/101-automerge-required-build/checks.md:54: the stand-in `gh` answers any `pr view` without looking at the PR number, `--repo` or the `--json` fields, so a step that read the wrong PR or left out `headRefOid` would still pass `automerge-script`; have it fail unless the call matches the expected arguments {tests S low}

**Requirement coverage**

| Requirement | Proof | Judgement from reading it |
|---|---|---|
| R1 | `one-build` | Fails on the old `ci.yml` (no branch filter). It misses the two commented-out steps above. |
| R2 | `automerge-scope` | Passes on the old code, as expected for conditions being kept. It fails if `needs`, the author condition or the update-type condition is removed or widened. |
| R3, R4, R5 | `automerge-script` | Expected to fail on the old code, which has no `HEAD` env. It runs the real step script and covers one refusal then a merge, five refusals, and a closed or pushed-to PR both before and between tries. It writes only to a temporary folder. It needs `jq`, and a person has to run it at the landing. |
| R6 | `automerge-limits` | Expected to fail on the old code (`pull-requests: write`, `git/refs`, `@dependabot`). It can fail and leaves the tree unchanged. |
| R7 | `pr-checks` | Expected to fail on the old code (no `pr_checks`). It is sound. |
| R8 | `docs` | Expected to fail on the old docs. It joins lines before matching phrases, so a rewrap won't break it. |
| R9 | `npm run lint` | The gate record shows exit 0 with the tree unchanged. |

**Run:** I ran no tests or checks. The repo has no unit tests, so the gate record has no test count. It shows `npm run lint` passing (`build/round-1.gate.md`). The hole in `one-build` comes from reading its patterns against `ci.yml`, not from running them.
