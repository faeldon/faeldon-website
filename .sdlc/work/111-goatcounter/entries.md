# 111-goatcounter — entries

## [2027-01-02-1] [nit] Exclude public/count.js from astro check to quiet its four hints

Left undone by 111-goatcounter, filed as a nit when it landed: `npm run build` prints four `astro check` hints about `public/count.js` (an unused argument, deprecated `substr`). They're hints, not errors, and the file stays as upstream wrote it. Excluding it in `tsconfig.json` would quiet them.
See .sdlc/work/111-goatcounter/notes.md in its commit.

Theme: style
Paths: tsconfig.json
Cost: S
Value: low
Raised by: 111-goatcounter
