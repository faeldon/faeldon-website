DECISION: READY

**Why**

All twelve requirements are built, and each has a `check:dist` assertion, the lint gate or a `checks.md` check behind it. Round 1's three reviewers all returned PASS, with no open change. The behaviour reviewer loaded real pages in headless Chrome. The live hostname sent one request per page with the slash path, the four other hosts sent none, and no cookie was set.

**Open items**

- None. The docs reviewer's one nit, that `AGENTS.md` doesn't mention `#toggle-goatcounter`, is already recorded as minor in `findings.md` (F1).

**Decisions to confirm**

- SETTLED: D1: R4 asks for a byte-identical file, and the blob id proves that. Round 1's behaviour reviewer also ran the spec's own method, downloading upstream at `c031008` and comparing with `cmp`. The files were identical, and `git hash-object` gave the id written in `checks.md`.

**The builder's steps for a person**

None of the three stands in for a missing test.

- **The GoatCounter account:** this is outside the repo. `intent.md` says James created it on 2027-01-02, so the step only confirms it. It matters most: if the code belonged to someone else, they would receive the visits.
- **The deploy preview:** R2's assertions and two headless Chrome runs already cover this behaviour. The step is the real page load the spec asks for.
- ***Still fails* (R7, R8):** this is a sound `checks.md` check. The builder's evidence record shows it exiting 0 in both runs. A person runs it only because the factory's read-only list refuses it.

**Acceptance checks that a landing train could fail**

- ***Docs*: no rewrite against `"$SDLC_BASE"` is needed before landing.** It checks the final wording of `AGENTS.md` and `README.md`, and a comparison with the base would prove less.
  - **Could fail on a rewrap:** `is two small scripts` in `AGENTS.md` and `Two small scripts` in `README.md` are matched line by line. Each sits on one line today. If a stacked change rewraps either, use the whole-file form, such as `grep -qzE 'Two[[:space:]]+small[[:space:]]+scripts' README.md`.
  - **Could miss a wrapped phrase:** `no analytics`, `is one small script` and `The only script` are checked as absent. Each sat on one line in the old text, so a plain revert would still be caught.
  - **Safe as they are:** the other multi-word phrases already use the whole-file form, except `GoatCounter code`, which is in a table row that can't wrap.

**What the person should see at the landing**

- SHOWN: the footer of every page now reads "Visits are counted without cookies, using GoatCounter." — it is public wording, as R6 approved it
- SHOWN: `README.md` now says `public/count.js` is under GoatCounter's ISC license, not MIT — the builder added this beyond R12, and the docs reviewer found it matches the file's header
- SHOWN: opening a live page at `#toggle-goatcounter` stops counting in that browser, and opening it again resumes — James can use it to leave his own visits out, and only the spec and `count.js` mention it
- SHOWN: landing starts counting real visits within minutes, and the live-page, dashboard and blocked-script checks (spec Verification, steps 3 to 5) come after the deploy — no test has sent a visit to the real GoatCounter, so the dashboard is unproven until then

**For the person at ship**

- Look first at the inline script at the end of `src/layouts/BaseLayout.astro`, then the `111-R…` assertions and the script rule in `scripts/check-dist.mjs`.
- **The `check:dist` rule in `AGENTS.md`** is loosened by exactly one script. The spec's *Contracts touched* approves this.
- **`/count.js`** is a new public address that replaces no page. It is approved in the same section and by R3.
- `plan.md` is an unfilled scaffold, so it has no rollback. The spec's *Removing it* lists what to delete. Only `skipgc` stays behind, in the browsers of visitors who opted out.

- IMPACT: minor — James can newly see page views and referrers, readers get a footer line, and no published URL or existing behaviour changes

**Undone items**

- UNDONE: `npm run build` prints four `astro check` hints about `public/count.js` (an unused argument, deprecated `substr`). They're hints, not errors, and the file stays as upstream wrote it. Excluding it in `tsconfig.json` would quiet them. → nit: tsconfig.json: Exclude public/count.js from astro check to quiet its four hints {style S low}
