VERDICT: PASS

## Notes

- NIT: AGENTS.md:59: the counter's entry doesn't mention that opening a live page at `#toggle-goatcounter` turns off counting in that browser, and opening it again turns it back on. Only `public/count.js` and this change's spec say so, and James would want it to leave himself out {docs S low}

**Done well**
- `AGENTS.md`, *Client-side JavaScript* and *Commands*, matches the code and `scripts/check-dist.mjs`: the host gate, `/count.js`, exactly one counter per page, no other script on a page without an outline, and Google Analytics and Metomic still banned.
- The new `public/count.js` entry gives the upstream commit, the lint and format exclusions, how to update the copy and that Dependabot doesn't.
- `README.md` drops the old "only script" claim, adds the GoatCounter code to the `src/config.ts` row and to the advice for reusers, and notes the ISC exception, which matches the header of `public/count.js`.

**Read:** `AGENTS.md`, `CLAUDE.md`, `README.md`, `intent.md`, `spec.md`, `plan.md` (still the unfilled template), `decisions.md`, the diff and `public/count.js`. I also searched `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.sdlc/REVIEW.md`, `.sdlc/SDLC.md` and `.sdlc/config.toml` for script, analytics, cookie and privacy claims and found nothing this change makes false.

I didn't check that `public/count.js` matches upstream at `c031008`, which is R4's check rather than a docs question. I didn't run the gate.
