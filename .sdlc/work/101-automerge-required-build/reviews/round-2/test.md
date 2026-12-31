VERDICT: PASS

## Notes

The kept change was made. `checks.md`'s `one-build` now has a whole-line `grep -qxF` for each of `npm ci`, lint, build, `check:urls` and `check:dist`. Each pattern matches the current line in `ci.yml` (lines 20-22 and 24-25). A step that is commented out or removed no longer matches, so R1's "a step is missing" is covered.

The reworked wording in `.sdlc/SDLC.md` and `.sdlc/config.toml` doesn't break any check, judging by reading them:
- **`docs`:** "required `build`" is still on one line, at `SDLC.md:77`.
- **`pr-checks`:** the three keys are unchanged, and no `[` sits between `[git]` and `pr_checks`.

This nit from round 1 is still true:

- NIT: .sdlc/work/101-automerge-required-build/checks.md:54: the stand-in `gh` answers any `pr view` without looking at the PR number, `--repo` or the `--json` fields, so a step that read the wrong PR or left out `headRefOid` would still pass `automerge-script`; have it fail unless the call matches the expected arguments {tests S low}

**Checks, as I expect them to behave**
- `one-build`, `automerge-scope`, `automerge-script`, `automerge-limits`, `pr-checks` and `docs` should pass on this change.
- `ci.yml` is not among the reworked paths, so my round 1 judgement of the other five checks stands.

**Run:** I ran no tests or checks. The repo has no unit tests, so there is no test count. `build/round-2.gate.md` shows `npm run lint` exiting 0 with the tree unchanged.
