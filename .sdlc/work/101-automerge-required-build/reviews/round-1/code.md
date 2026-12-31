VERDICT: PASS

## Notes

I found no Critical or Required issues. R1 to R8 each have their code and a `checks.md` section that covers it. R9 is covered by the gate, which ran `npm run lint` and passed.

- NIT: .github/workflows/ci.yml:53: the step runs under `bash -e`, so a single transient failure of `gh pr view` in `now=$(…)` ends the job at once, without the remaining tries. It turns red and lands nothing, so this is safe, but that update then waits for a rerun. Handling a failed read as a failed try (sleep, then `continue`) would fix it. {robustness S low}

**Done well**
- The merge is pinned to the event's head commit with `sha=`, and the pull request is re-read before each try. A push or close between tries therefore lands nothing.
- `pull-requests` drops to `read`, and the fast-forward and the comment-to-Dependabot paths are removed entirely.
- `automerge-script` runs the real step text taken from `ci.yml` against stand-in `gh` and `sleep`, so it tests behaviour rather than wording.

**Not verified:** how GitHub itself behaves. That includes whether `contents: write` with `pull-requests: read` is enough for the merge call; I believe it is, from general knowledge. The spec's Verification section leaves the first real use to you.

**What I ran:** only read-only `git status`, `git diff` and `git grep`, plus file reads. I ran no tests, gate or `checks.md` section. The gate result comes from `build/round-1.gate.md`, and the check results from the builder's report. `plan.md` is still the unfilled template, so I reviewed against `spec.md`.
