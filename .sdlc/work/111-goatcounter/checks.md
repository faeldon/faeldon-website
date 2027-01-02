# Checks

> The change's acceptance checks: each `## ` section is one, which only a deliberate revert could
> fail, so it stays out of the suite. `/sdlc:ship` reruns every one from the checkout root before
> it commits. A factory landing runs the ones its build's `precheck` already passed only as
> stacked in its train, and the rest through `factory.py accept` before the commit and again as
> stacked. A check passes when its one `sh` block, run under `set -e`, exits 0 within its time
> limit and leaves the working tree as it found it, so any command failing outside an `if` or
> `while` test, a `||` or `&&` list or a `!` fails it. The limit is the repo's `[checks] timeout`, 300 seconds unless set;
> a line of its own beside the block, `Timeout: 600`, sets that check's, from 1 to 1800. `sdlc.py`
> reads each section's name, that line and that block, nothing else.

*Footer* and *Still fails* read `dist/`, so they need a fresh `npm run build`.

## Vendored copy

R4: `public/count.js` is upstream's file at `c031008`, byte for byte: git gives both the same blob id,
a hash of the bytes. Only an edit to the copy could fail it. The id below is GitHub's for that file:
`gh api 'repos/arp242/goatcounter/contents/public/count.js?ref=c031008' --jq .sha`. `.nvmrc` is only
there because `git diff` needs a second file.

```sh
git diff --no-index --full-index .nvmrc public/count.js | grep -qF '..3b5f6bc87a35c67875fd3efe52e75f8317949d85'
```

## Footer

R6: every built page carries the footer's line. Only removing or rewording it could fail it.

```sh
grep -qF 'Visits are counted without cookies, using GoatCounter.' dist/index.html
grep -rLF --include='*.html' 'Visits are counted without cookies, using GoatCounter.' dist | grep -c '' | grep -qx 0
```

## Still fails

R7 and R8: in a copy of the built site, `check:dist` passes as built, then fails on an unrelated
inline or external script, and on a Google or Metomic tag. Only loosening its rules could fail it.
A person runs it: it has to execute `check-dist.mjs`, which the factory's read-only list can't.

```sh
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
cp -R dist scripts netlify.toml "$d/"
cd "$d"
node scripts/check-dist.mjs > as-built.log
cp dist/index.html index.html
fails() {
  awk -v tag="$2" '{ sub("</body>", tag "</body>"); print }' index.html > dist/index.html
  ! cmp -s index.html dist/index.html || return 1
  ! node scripts/check-dist.mjs > out.log || return 1
  grep -qF "FAIL $1" out.log
}
fails 'redesign no page without an outline' '<script>console.log(1)</script>'
fails 'redesign no page without an outline' '<script src="/other.js"></script>'
fails 'R11 ' '<script async src="https://www.googletagmanager.com/gtag/js"></script>'
fails 'R11 ' '<script src="https://consent-manager.metomic.io/embed.js"></script>'
```

## Nothing depends on it

R10: under `src/`, only the config and the layout mention GoatCounter. Only wiring it in elsewhere
could fail it.

```sh
grep -qi goatcounter src/config.ts
grep -qi goatcounter src/layouts/BaseLayout.astro
grep -rliE 'goatcounter|count\.js' src | grep -cvxE 'src/(config\.ts|layouts/BaseLayout\.astro)' | grep -qx 0
```

## Untouched paths

R11: the slugs, the kill switch, the deploy config, CI and the published URLs are as they were.
CI's `npm run check:urls` covers the rest of R11.

```sh
git diff --quiet "$SDLC_BASE" -- src/lib/posts.ts public/sw.js netlify.toml .github/workflows scripts/expected-urls.txt
```

## Docs

R12: the docs say what the site now ships, and the old statements are gone. Only reverting the
wording could fail it.

```sh
grep -qF 'is two small scripts' AGENTS.md
grep -qF 'src/components/Outline.astro' AGENTS.md
grep -qzE 'visit[[:space:]]+counter,[[:space:]]+inline' AGENTS.md
grep -qzE 'fails[[:space:]]+a[[:space:]]+page[[:space:]]+without[[:space:]]+exactly[[:space:]]+one[[:space:]]+counter' AGENTS.md
grep -qzE 'no[[:space:]]+Google[[:space:]]+Analytics[[:space:]]+or[[:space:]]+Metomic' AGENTS.md
grep -qzE 'public/count\.js`\*\*[[:space:]]+is[[:space:]]+an[[:space:]]+unedited[[:space:]]+copy' AGENTS.md
grep -qF 'c031008' AGENTS.md
grep -qzE 'Dependabot[[:space:]]+doesn.t[[:space:]]+update[[:space:]]+it' AGENTS.md
grep -qzE 'To[[:space:]]+update[[:space:]]+it' AGENTS.md
grep -cF 'no analytics' AGENTS.md | grep -qx 0
grep -cF 'is one small script' AGENTS.md | grep -qx 0
grep -qE 'src/config\.ts.*GoatCounter code' README.md
grep -qF 'Two small scripts' README.md
grep -cF 'The only script' README.md | grep -qx 0
```
