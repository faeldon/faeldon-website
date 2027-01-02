The visit counter is built on all 14 pages, and lint, build, `check:urls`, `check:dist` and all six acceptance checks pass. Nothing is committed.

**Slices**
1. **Checks:** `scripts/check-dist.mjs` gained the `111-R1`, `R2`, `R3` and `R5` assertions. Its "no script without an outline" rule now allows only the counter.
2. **Counter:** the site code is in `src/config.ts`. The inline script and footer line are in `src/layouts/BaseLayout.astro`. `public/count.js` is upstream's file at `c031008`, and ESLint and Prettier skip only that file.
3. **Docs:** `AGENTS.md` and `README.md` are updated as R12 asks. I also added one clause to the README's licence line, because `count.js` is under the ISC license, not MIT.

**Proof by requirement**

The new assertions were first red on the old build, with 23 failures.
- **R1:** changing the site code to `altcoder2` failed the `111-R1` host and endpoint line. In a copy of `dist/`, a page with no counter, two counters or another host failed its own `111-R1` line.
- **R2:** making the host condition always true failed `111-R2` on all four other hosts. Dropping `async`, or adding a `fetch`, failed it on the live host.
- **R3:** putting `gc.zgo.at` in the pages failed `111-R3`, and so did deleting `dist/count.js`.
- **R5:** writing `document.cookie` in the inline script failed `111-R5`. So did a cookie write, or a `setItem` for another key, in `count.js`.
- **R4, R6, R7, R8, R10, R11, R12:** proved by `checks.md`, so no broken run is owed. I still loosened the R7 and R11 rules in a copy, and *Still fails* went red each time. The `check:urls` half of R11 was run directly and is also in CI.
- **R9:** lint failed with 77 errors on `count.js` before the two ignore entries, and passes with them.

Every break in the source was put back and the site rebuilt green.

**Acceptance checks the read-only list refuses**
- *Vendored copy* has to download the upstream file to compare it.
- *Still fails* has to edit a copy of `dist/` and run the script on it.
- No read-only form can prove either, so a person runs them. *Untouched paths* is refused only because it uses `"$SDLC_BASE"`. *Footer*, *Nothing depends on it* and *Docs* pass the list.
- *Footer* and *Still fails* need a fresh `npm run build`.

**Left in `notes.md`:** the build now prints four harmless `astro check` hints about `count.js`. `plan.md` is still the unfilled scaffold.

- PERSON: confirm that the GoatCounter site with code `altcoder` exists and is yours, James
- PERSON: open the deploy preview's home page, a post with an outline and a category page, and check there is no request for `/count.js` or goatcounter.com, no console errors, and the footer reads well, James

The live-site, dashboard and blocked-script checks in the spec's Verification (steps 3 to 5) come after the deploy.

## Evidence

- `factory.py check 111` (lint): ESLint and Prettier clean.
- `npm run build`: 0 errors, 0 warnings, 4 hints.
- `npm run check:urls`: 17/17 published URLs present or redirected.
- `npm run check:dist`: 24 `111-` lines ok, ending `all checks passed`.
- All six `checks.md` blocks, run under `sh -e` with `SDLC_BASE` set to the merge base with `main`: each exited 0.
- **Page load in headless Chrome**, with the built site served locally under the live hostname and outside hosts blocked, so no visit reached GoatCounter:
  - On `james.faeldon.com`, the home page, a post and a category page each loaded `/count.js` and tried one POST to `altcoder.goatcounter.com/count` with the slash path.
  - There were no cookies, nothing in local storage and no leaked global names. The only console message was the blocked request.
  - On a stand-in `netlify.app` host there were no requests and no console messages.
  - With both addresses blocked, the post's outline still marked its section.
  - Footer screenshots at 1280 and 390 pixels wide read well.
- Docs search: `git grep -niE 'only script|one small script|no analytics'` outside `.sdlc` and `blog` found nothing left. A wider `git grep` for `script|analytics|cookie` over the docs, scripts and `src` showed no other place that needed changing.

I rewrote *Vendored copy* so the factory can run it. *Still fails* stays as it is, and a person has to run it. Only `checks.md` changed this time, and all six checks still pass.

- **Vendored copy:** it no longer downloads anything. It uses `git diff` to check that `public/count.js` has the same blob id, a hash of the file's bytes, as upstream's file at `c031008`. I took that id from GitHub's API, and `checks.md` gives the command to look it up again. The read-only list now passes this check. Run against a copy with one byte added, the same command fails.
- **Still fails:** no shape the list passes can prove it. R7 and R8 say that `check:dist` fails when a page gains an unrelated script, or a Google or Metomic tag. Showing that means adding the tag to a copy of the site and running `check-dist.mjs` on it, and the list allows neither writing files nor running Node. Searching the script's source for its rules would pass the list, but would only show that the text is there, not that the rules work. `checks.md` now says a person runs it. It works in a temporary folder that it deletes afterwards, and needs a fresh `npm run build` first.

R4 in the spec says this check downloads the file and compares it with `cmp`, so the new method differs from the approved wording:

- DECISION: [default: spec] Check R4 by upstream's blob id instead of by download and `cmp`? Going ahead with the blob id unless told otherwise.
  - OPTION: blob id — runs offline and unattended, and still proves every byte matches; it relies on the id written in `checks.md`, which anyone can look up on GitHub
  - OPTION: download and `cmp` — follows the spec's wording and fetches upstream each time; needs the network, and a person has to run it
  - WHY: R4's requirement, a byte-identical file, is still fully proved, and the factory can run the check before the landing

- PERSON: R7, R8: run the *Still fails* check in `checks.md` after a fresh `npm run build`, James

## Evidence

- `gh api 'repos/arp242/goatcounter/contents/public/count.js?ref=c031008'`: blob `3b5f6bc87a35c67875fd3efe52e75f8317949d85`, 9213 bytes. `git hash-object public/count.js` gave the same id, and `wc -c` the same size.
- All six `checks.md` blocks, run under `sh -e` with `SDLC_BASE` set to the merge base with `main`: each exited 0.
- The factory's own `read_only_command()` on each block: it passes *Vendored copy*, *Footer*, *Nothing depends on it* and *Docs*. It refuses *Still fails*, and *Untouched paths* only for using `"$SDLC_BASE"`, which is allowed.
- The new *Vendored copy* command on a copy of `count.js` with one byte added: exit 1.
