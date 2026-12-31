VERDICT: PASS

## Notes

I read `checks.md` against the current code and ran none of it. I expect every section to pass.

| Check | Expected | Why |
| --- | --- | --- |
| `one-build` | Pass | `push` is limited to `branches: [master]`. The `build` job and its five commands are in order, and the comment between them has no hyphen to break the pattern. |
| `automerge-scope` | Pass | `needs: build`, the Dependabot author condition and the npm patch/minor step condition match line for line (`ci.yml` lines 32–45). |
| `automerge-script` | Pass | `HEAD:` is set from the PR's head SHA, and the 10-space `run: \|` block is what the `awk` extracts. My own stand-ins gave the exit codes and merge-call counts it asks for. The two cases where the PR changes between tries rest on reading the loop, which reads the PR again before each try. |
| `automerge-limits` | Pass | The permissions are exactly `contents: write` and `pull-requests: read`. The only checkout is in `build`, and `ci.yml` has no `git/refs` or `@dependabot`. |
| `pr-checks` | Pass | All three keys are present, and no `[` sits between `[git]` and `pr_checks`. |
| `docs` | Pass | `AGENTS.md` has no `fast-forward` and says "requires the `build` check". `.sdlc/SDLC.md` says "required `build`". |

- **Not run:** a real merge through GitHub Actions. That needs this change on `master` and the two settings the spec leaves to you. The spec's "watched on first real use" items are still unproven.
- **Settings today:** auto-merge is off and there are no rulesets, as expected before the spec's steps 2 and 3. Until then, the new docs describe a rule that doesn't exist yet.
- **Doc wording:** `.sdlc/SDLC.md` says "A pull request merges itself by rebase once the required `build` check passes", and the `land` comment in the config says much the same. Majors and Actions updates don't merge themselves, and nor would a PR without auto-merge turned on. The spec's R8 asks for this wording and `AGENTS.md` states the exception, so I don't count it as a failure.
- **A failed PR lookup isn't retried:** if `gh pr view` fails, the job goes red at once and asks for no merge. That is safe, and the spec only requires retries for a refused merge.

## Evidence

**Gate.** `build/round-1.gate.md` records `npm run lint` passing with exit 0. I did not run the gate again.

**Build and checks.** I made a scratch copy from the base commit, laid the five changed files over it and cloned `node_modules`. There `npm run build` exited 0 with 16 pages. `check:urls` found 16 of 16 published URLs, `check:dist` ended "all checks passed", and Prettier accepted `.github` and `AGENTS.md`.

**Merge step.** I took the step's script from `ci.yml` with a YAML parser and ran it under `bash -e` with my own stand-in `gh` and `sleep`:

| Case | Merge calls | Exit |
| --- | --- | --- |
| Merge accepted first time | 1 | 0 |
| One refusal, then accepted | 2 | 0 |
| Four refusals, then accepted | 5 | 0 |
| Refused every time | 5 | 1, with GitHub's message and the `::error::` line printed |
| PR merged, closed or at another head | 0 | 0, with a message saying why |
| PR lookup fails | 0 | 1 |

Each first merge call I printed was `PUT repos/o/r/pulls/7/merge` with `merge_method=rebase` and `sha` set to the judged head.

**Workflow file.** The YAML parses to a `push` trigger on `master` only plus an unfiltered `pull_request`, with jobs `build` and `automerge`.

**Against GitHub, read-only.** The script's `gh pr view … --jq` expression on #98 printed `OPEN 705939372ed1e4465fac31e67f082768752b4527`. The repo allows rebase merges only, has `allow_auto_merge: false` and returns an empty ruleset list.

I removed the scratch folder afterwards. `git status` shows the five modified files and the untracked `.sdlc/work/`.
