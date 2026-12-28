# Inbox

> Where change requests arrive, before anyone decides to act on them. Every entry is a **seed**,
> something a change may grow from, and its tag is its kind: `[idea]` a change someone proposes,
> `[bug]` something already shipped that is broken, `[nit]` a finding `/sdlc:ship` approved
> unfixed. Each is a `## [YYYY-MM-DD-n] [idea] <title>` heading, its id the day it came in and a
> count from `sdlc.py next-entry`, then a few lines on why and where it came from. A `[bug]` has
> `Severity:` (a word from the process doc), `Paths:` and, once confirmed, `Introduced by:
> NNN-slug` lines; a `[nit]` has `Theme:`, `Paths:`, `Cost:`, `Value:` and `Raised by: NNN-slug
> (pass)` lines. A seed that must wait for others carries an `After: <id>, <id>` line. An entry is
> named by its id, written bare, or by its title, quoted. `/sdlc:status` reads the tags and those
> lines to put forward what's next. `/sdlc:intent` promotes a seed into a change, whose type
> (`feature`, `fix`, `refactor`, `docs`, `chore`…, listed in the process doc) its kind suggests,
> and tags an idea `[building]`; that change's commit deletes the entry, and history keeps it. A
> `[seed]` tag, from before ideas had their own, reads as `[idea]`.

## [2026-12-28-1] [nit] Automerge reads every failed fast-forward as "master moved" and stays green

The automerge job's `else` branch takes any non-zero exit from the ref update (a 403, a ruleset,
a 5xx, a rate limit) as a moved master: it posts `@dependabot rebase` and exits 0, so a broken
automerge never goes red. Ask for a rebase only on GitHub's "not a fast forward" refusal, and
print the output and exit 1 on anything else.
Theme: dependency updates
Paths: .github/workflows/ci.yml
Cost: S
Value: med
Raised by: 091-dependabot (correctness)

## [2026-12-28-2] [nit] Automerge lands a Dependabot PR closed or superseded while its build ran

The ref update checks only that master hasn't moved, where `gh pr merge --match-head-commit`
also refused a closed PR or one whose head changed. Before the update, check `gh pr view` reports
the PR `OPEN` with head `${{ github.event.pull_request.head.sha }}`, else exit 0 without landing.
Theme: dependency updates
Paths: .github/workflows/ci.yml
Cost: S
Value: med
Raised by: 091-dependabot (correctness)

## [2026-12-28-3] [nit] 091's plan.md still describes the squash merge in its design and Verification

plan.md's settled questions, Changes and Verification name the `base` step, the concurrency group
and `--match-head-commit`, which review fix F3 removed; its "Found while building" note records
the change. The folder leaves master at close, so this matters only to someone reading 091 later.
Theme: dependency updates
Paths: .sdlc/work/091-dependabot/plan.md
Cost: S
Value: low
Raised by: 091-dependabot (context)
