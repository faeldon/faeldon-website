VERDICT: PASS

## Notes

Both changes kept from last round are made. I read `checks.md` against the current code and ran none of it. I expect all six sections to pass.

| Check | Expected | Why |
| --- | --- | --- |
| `one-build` | Pass | The five new whole-line matches correspond to `ci.yml` lines 20–22 and 24–25, each with six leading spaces. A commented-out step no longer matches its whole line. The two earlier patterns still fit the file. |
| `automerge-scope` | Pass | `needs: build`, the Dependabot author condition and the npm patch/minor step condition are all there (`ci.yml` lines 32–45). |
| `automerge-script` | Pass | `HEAD:` is the pull request's head SHA, and the `run: \|` block is indented as the extraction expects. My own stand-ins gave the expected exit codes and merge-call counts. The cases where the pull request changes between tries rest on the loop reading it again before each try. |
| `automerge-limits` | Pass | The permissions are `contents: write` and `pull-requests: read`. The only checkout is in `build`, and `ci.yml` has no `git/refs` or `@dependabot`. |
| `pr-checks` | Pass | `[git]` parses with `land = "pr"`, `direct = "admin"` and `pr_checks = ["build"]`. |
| `docs` | Pass | `AGENTS.md` is unchanged since round 1, has no `fast-forward` and says "requires the `build` check". `.sdlc/SDLC.md` still says "required `build`". |

- **Not run:** a real merge through GitHub Actions, which needs this change on `master` and the two GitHub settings. The spec's "watched on first real use" items are still unproven.
- **Settings today:** auto-merge is off and there are no rulesets, as expected before the spec's steps 2 and 3. Until then, the docs describe a rule that doesn't exist yet.

## Evidence

**Gate.** `build/round-2.gate.md` records `npm run lint` passing with exit 0. I did not run the gate again, and I did not repeat the build or the URL and dist checks.

**What the rework changed.** File hashes against `build/round-1.files` differ only for `.sdlc/SDLC.md` and `.sdlc/config.toml`. `ci.yml`, `AGENTS.md` and `dependabot.yml` are identical to round 1.

**Kept docs change.** `.sdlc/SDLC.md` now says "A pull request that `/sdlc:close` opens merges itself by rebase once the required `build` check passes." The `land` comment in `.sdlc/config.toml` is narrowed the same way, and the config still parses.

**Merge step.** I took the step's script from `ci.yml` with a YAML parser and ran it under `bash -e` with stand-in `gh` and `sleep`:

| Case | Merge calls | Exit |
| --- | --- | --- |
| Merge accepted first time | 1 | 0 |
| One refusal, then accepted | 2 | 0 |
| Refused every time | 5 | 1, with the `::error::` line |
| Pull request closed | 0 | 0, with a message saying why |
| Pull request at another head | 0 | 0, with a message saying why |

The merge calls asked for `merge_method=rebase` with `sha` set to the judged head.

**GitHub, read-only.** The repo returns `allow_auto_merge: false` and an empty ruleset list. `git status` shows the same five modified files and the untracked `.sdlc/work/`.
