# Notes

- [x] `npm run build` prints four `astro check` hints about `public/count.js` (an unused argument, → nit: 2027-01-02-1
  deprecated `substr`). They're hints, not errors, and the file stays as upstream wrote it. Excluding
  it in `tsconfig.json` would quiet them.
