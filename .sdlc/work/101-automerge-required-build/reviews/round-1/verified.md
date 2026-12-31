- KEPT: test: C1: .sdlc/work/101-automerge-required-build/checks.md: `one-build` still passes with `npm ci` or `check:urls` commented out, so it misses R1's "a step is missing" for those two; add a whole-line match for each step
- KEPT: docs: C2: .sdlc/SDLC.md:76: "A pull request merges itself" is too broad, since Dependabot majors and Actions updates stay open with `build` green; narrow it to the ones `/sdlc:close` opens, and likewise the `land` comment in `.sdlc/config.toml`

## Notes

- **C1:** I commented out each of the five steps in turn, in memory, and ran both `one-build` patterns on the result. It passed with `npm ci` commented out and with `check:urls` commented out, and failed for the other three. The change is listed under `untouched`, but `checks.md` is this change's own file, so the fault isn't pre-existing code.
- **C2:** The current wording follows R8 and the spec's `.sdlc/SDLC.md` bullet almost word for word. I kept the change anyway because the sentence is false for majors and Actions updates, which `AGENTS.md` and `ci.yml` show wait for a person. The suggested wording still passes the `docs` check's "required `build`" pattern and still meets R8. The `config.toml` half is the weaker part, because that comment is about changes landing, but narrowing it costs nothing.
- **Gate:** `build/round-1.gate.md` records `npm run lint` passing with exit 0. It gives no test count, as the repo has no unit tests. I did not run the gate or any `checks.md` section.
