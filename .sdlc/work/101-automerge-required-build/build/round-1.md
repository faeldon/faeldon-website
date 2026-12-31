# 101, round 1: build report

R1 to R9 are built and uncommitted in the worktree. All six acceptance checks, lint, build, `check:urls` and `check:dist` pass. Nothing here has run against GitHub itself; `automerge` was only run with stand-in commands.

## What was built

1. **`ci.yml` trigger (R1):** `push` now runs on `master` only, and `pull_request` stays unfiltered. The `build` job is unchanged.
2. **`ci.yml` `automerge` (R2 to R6):**
   - The step's script is the one in the spec's Design. It merges by rebase at the event's head commit.
   - It re-reads the pull request before each of up to five tries, and goes red after the fifth refusal.
   - `pull-requests` drops from `write` to `read`. The fast-forward and the `@dependabot rebase` comment are gone.
3. **`.sdlc/config.toml` (R7):** `pr_checks = ["build"]` is added; `land` and `direct` keep their values.
4. **Docs and comments (R8):** I updated `AGENTS.md` in three places, *The path to users* in `.sdlc/SDLC.md`, and the comments in `dependabot.yml`, `config.toml` and `ci.yml`.

## Checks and their broken runs

`checks.md` has the six sections the spec names, written before the change. Five were red first. `automerge-scope` was already green, because R2 keeps conditions that exist today.

I made each break below on a scratch copy of the files, not in the worktree, and the named check went red each time:

- **R1, `one-build`:** the push filter removed, `build` renamed, `check:dist` dropped.
- **R2, `automerge-scope`:** `needs` removed or commented out, the author condition removed, `semver-major` added.
- **R3, `automerge-script`:** squash instead of rebase, no `sha`, `github.sha` instead of the head commit, one try, six tries.
- **R4, `automerge-script`:** exit 0 after five refusals, GitHub's message hidden.
- **R5, `automerge-script`:** the open-state guard removed, the head guard removed, the guard exiting 1.
- **R6, `automerge-limits`:** `pull-requests: write`, an extra permission, a checkout in the job. I didn't break the `git/refs` and `@dependabot` parts separately.
- **R7, `pr-checks`:** `direct` changed, `pr_checks` commented out. I didn't break `land`.
- **R8, `docs`:** the required-check wording removed from `AGENTS.md`, then from `SDLC.md`.
- **R9:** proved by the lint run, so it has no broken run.

## For the reviewers

- **Grep instead of parsing:** the spec says `one-build` and `automerge-scope` parse `ci.yml`. I used greps that span whole neighbouring lines, because the read-only list passes those unattended. They fail on every case the spec names.
- **One check needs a person's go-ahead:** the read-only list refuses `automerge-script`. No allowed shape can prove R3 to R5, since the check has to run the step's script. It works in a temporary folder it removes, never calls the real `gh`, and needs `jq`.
- **Docs run ahead of GitHub:** `AGENTS.md` and `SDLC.md` describe the ruleset as already in place, as the spec asks. That becomes true only once the person does Verification steps 2 and 3, after landing. I wrote no `- PERSON:` line, because those steps can't be done before the landing's yes.

`plan.md` is still the unfilled scaffold, and there is no `notes.md`. I have no decisions to raise.

- UNTESTABLE: none

## Evidence

- `sdlc.py accept 101`: overall `passed: true`, with no problems or warnings.
- `factory.py check 101`: ESLint and Prettier clean. No code was edited after it.
- `npm run build`: 16 pages built.
- `npm run check:urls`: 16/16 published URLs present.
- `npm run check:dist`: "all checks passed".
- `shellcheck` on the step's script: one warning, that the loop counter `try` is unused, which is intended.
- The factory's `read_only_command` on each check: five pass, and `automerge-script` is refused for `$` outside single quotes.
- `git grep` for `automerge`, `fast-forward`, `every push`, `Rebase and merge` and `required` across `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `.sdlc/` and `.github/`: no stale description left. The repo has no `docs/` folder.

# 101, round 1: `automerge-script` stays as written

I haven't rewritten `automerge-script`, because no shape the read-only list allows can prove R3 to R5. The person will need to run it at the landing. No files changed in this reply, and the work is still uncommitted.

## Why no allowed shape works

- **The requirements describe behaviour.** They cover what the step does when GitHub refuses once, refuses five times, or the pull request is closed or pushed to between tries. The spec says this check "runs the step's own script, taken from `ci.yml`".
- **The list allows nothing that can run a script.** It permits only `grep`, `ugrep`, `cat`, `head`, `tail`, `wc`, `test`, `[`, `true`, `false` and read-only `git`. It also refuses the variables, redirects and substitutions the stand-ins need, so fixing the `$` it named would only expose the next refusal.
- **A grep would prove less.** It could show that the script's text hasn't changed, but not that five refusals turn the job red or that a closed pull request gets no merge call. It would also fail on a harmless rewording.

## What the person is approving

The check takes the `automerge` step's script from `ci.yml` and runs it seven times with stand-in `gh` and `sleep` commands. It never calls the real `gh`, so it can't reach GitHub or merge anything. It writes only to a temporary folder, which it removes. It needs `jq` installed.

To run all six checks from the worktree:

```sh
uv run --quiet --script <home>/projects-personal/sdlc/scripts/sdlc.py accept 101
```

The other five checks pass the read-only list, so the factory can run them unattended.

## Gaps closed from my last report

I had left three breaks untested. I ran each on a scratch copy, and the check went red each time:

- **R6, `automerge-limits`:** a `git/refs` write added, then an `@dependabot` comment added.
- **R7, `pr-checks`:** `land` changed to `"local"`.

I have no decisions to raise.

- UNTESTABLE: none

## Evidence

- `automerge-script`, run on its own from the worktree: passes.
- `sdlc.py accept 101`: `passed: true`, no problems, all six checks passed.
- The three breaks above: `automerge-limits` and `pr-checks` passed on the unbroken copy, then failed on each break.
- `READ_ONLY_PROGRAMS` in the factory's `landing.py`: the programs listed above.
- `git status` and `git log -1`: the same five modified files plus `.sdlc/work/`, with `HEAD` still at `58ae728`.
