VERDICT: CHANGES

- CHANGE: [context] .sdlc/SDLC.md:76: it says "A pull request merges itself by rebase once the required `build` check passes", but that isn't true of every pull request. Dependabot's majors and Actions updates stay open with `build` green (`ci.yml`'s `automerge` conditions, and `AGENTS.md`'s Dependabot bullet). A pull request merges itself only when something asks for it: `/sdlc:close` turns on auto-merge, and `automerge` merges Dependabot's npm patches and minors. A ruleset only blocks a merge and never performs one. Edit to: "A pull request that `/sdlc:close` opens merges itself by rebase once the required `build` check passes." Leave the two sentences after it as they are. Make the same narrowing in the `land` comment at `.sdlc/config.toml:26-27` ("pull requests on GitHub, which merge themselves").

## Notes

- NIT: AGENTS.md:23: "every push to `master`" leaves out that merges `automerge` makes with `GITHUB_TOKEN` start no CI run on `master`, as `spec.md` says under Design. A reader could expect each Dependabot merge to be re-checked there; a half sentence would settle it. {docs S low}

**Not a change:** `AGENTS.md:60` and `SDLC.md` describe the ruleset as in place, but `gh api repos/{owner}/{repo}/rulesets` returns `[]` and `allow_auto_merge` is `false` today. The spec has this change land first and the person switch both settings on afterwards (Verification, steps 2 and 3), so the docs are true only once those are done.

**Done well:** `AGENTS.md` is updated in all three places the behaviour changed. The fast-forward and `@dependabot rebase` description is gone, and the invariant states both the admin bypass and that a direct push deploys without waiting. The `ci.yml` and `dependabot.yml` comments match the new step.

**Read:**
- **Docs and change files:** `AGENTS.md`, `CLAUDE.md`, `.sdlc/SDLC.md`, `.sdlc/config.toml`, `ci.yml`, the diff, `intent.md`, `spec.md`, the build report and `README.md`.
- **Commands:** `git status`, `git diff`, a `git grep` for merge and pull-request wording, and two read-only `gh api` calls (rulesets and repo merge settings).

I took from `spec.md`, not from the skill itself, that `/sdlc:close` turns on auto-merge. I also didn't test that Dependabot rebases a conflicting pull request without being asked.
