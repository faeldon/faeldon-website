# 101, round 1 rework: report

Both kept changes are made. All six acceptance checks and lint pass, and the work is still uncommitted.

## Kept changes

- **C1 (test), `checks.md`:** `one-build` now also matches each of the five steps as a whole line: `npm ci`, lint, build, `check:urls` and `check:dist`. The existing two patterns stay. I reproduced the gap first: the old check passed with `npm ci` or `check:urls` commented out.
- **C2 (docs), `.sdlc/SDLC.md` and `.sdlc/config.toml`:** both now say that a pull request `/sdlc:close` opens is the one that merges itself. In `SDLC.md` I used the reviewer's sentence, and the two sentences after it keep their words, though their lines rewrap.

## Broken runs

For R1, I commented out and then removed each of the five steps on a scratch copy of `ci.yml`. The new `one-build` failed all ten times and passed on the unbroken copy.

C2 changes only wording. The `docs` check still finds "required `build`" in `SDLC.md`.

## Left as it was

- `ci.yml`, `AGENTS.md` and `dependabot.yml` are unchanged in this rework.
- `automerge-script` still needs the person to run it at the landing, for the reasons in my last report.
- I have no decisions to raise, and there is no `notes.md`.

- UNTESTABLE: none

## Evidence

- `one-build` against the broken copies: before the fix, 2 of 10 breaks passed; after it, none did.
- `sdlc.py accept 101`: `passed: true`, no problems, all six checks passed.
- `factory.py check 101`: ESLint and Prettier clean, with nothing edited after it.
- `git grep -nE "merges? (itself|themselves)"` outside `.sdlc/work`: the only match is the narrowed `config.toml` comment. The `SDLC.md` sentence wraps between "merges" and "itself", so its diff is what shows that edit.
- `git log -1`: `HEAD` is still `58ae728`.
