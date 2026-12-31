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

## one-build

R1: only an edit to `ci.yml` could restore the branch-push run, rename `build` or drop a step.

```sh
grep -qzE 'on:[[:space:]]+push:[[:space:]]+branches: \[master\][[:space:]]+pull_request:[[:space:]]+permissions:[[:space:]]+contents: read[[:space:]]+jobs:[[:space:]]+build:[[:space:]]+runs-on: ubuntu-latest[[:space:]]+steps:' .github/workflows/ci.yml
grep -qzE '[-] run: npm ci[[:space:]]+- run: npm run lint[[:space:]]+- run: npm run build[[:space:]]+#([^-]|[[:space:]])*- run: npm run check:urls[[:space:]]+- run: npm run check:dist[[:space:]]+#' .github/workflows/ci.yml
grep -qxF '      - run: npm ci' .github/workflows/ci.yml
grep -qxF '      - run: npm run lint' .github/workflows/ci.yml
grep -qxF '      - run: npm run build' .github/workflows/ci.yml
grep -qxF '      - run: npm run check:urls' .github/workflows/ci.yml
grep -qxF '      - run: npm run check:dist' .github/workflows/ci.yml
```

## automerge-scope

R2: only an edit to the job could widen what it lands. Each pattern spans whole neighbouring lines,
so a condition removed, commented out or joined by another update type fails it. A `.` stands for
each single quote.

```sh
grep -qzE 'automerge:[[:space:]]+needs: build[[:space:]]+if: github.event_name == .pull_request. && github.event.pull_request.user.login == .dependabot\[bot\].[[:space:]]+runs-on:' .github/workflows/ci.yml
grep -qzE '[-] if: >-[[:space:]]+steps.meta.outputs.package-ecosystem == .npm_and_yarn. &&[[:space:]]+[(]steps.meta.outputs.update-type == .version-update:semver-patch. [|][|][[:space:]]+steps.meta.outputs.update-type == .version-update:semver-minor.[)][[:space:]]+env:' .github/workflows/ci.yml
```

## automerge-script

R3, R4, R5: runs the step's own script, taken from `ci.yml`, as GitHub does (`bash -e`), with
stand-in `gh` and `sleep` commands in a temporary folder. Only an edit to that script could fail it.

```sh
grep -qF 'HEAD: ${{ github.event.pull_request.head.sha }}' .github/workflows/ci.yml
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
export T
mkdir "$T/bin"
awk '/^  [a-z]/ { job = ($1 == "automerge:"); run = 0 }
  run && NF && !/^          / { run = 0 }
  run { print substr($0, 11) }
  job && /^        run: [|]$/ { run = 1 }' .github/workflows/ci.yml > "$T/step.sh"
test -s "$T/step.sh"
cat > "$T/bin/gh" <<'GH'
#!/bin/sh
case "$1 $2" in
  'pr view')
    while [ $# -gt 1 ] && [ "$1" != --jq ]; do shift; done
    jq -r "$2" "$T/pr.json" ;;
  'api -X')
    echo "$*" >> "$T/merges"
    [ "$(wc -l < "$T/merges")" -gt "$REFUSALS" ] && exit 0
    [ -z "$THEN" ] || echo "$THEN" > "$T/pr.json"
    echo 'gh: Stand-in refusal (HTTP 405)' >&2
    exit 1 ;;
  *) echo "unexpected: gh $*" >&2; exit 1 ;;
esac
GH
printf '#!/bin/sh\n' > "$T/bin/sleep"
chmod +x "$T/bin/gh" "$T/bin/sleep"

# try <the PR now> <refusals> <the PR after a refusal> <exit wanted> <merge calls wanted>
try() {
  echo "$1" > "$T/pr.json"
  : > "$T/merges"
  code=0
  REFUSALS=$2 THEN=$3 REPO=o/r PR=7 HEAD=judged PATH="$T/bin:$PATH" \
    bash -e "$T/step.sh" > "$T/log" 2>&1 || code=1
  cat "$T/log"
  test "$code" -eq "$4"
  test "$(wc -l < "$T/merges")" -eq "$5"
}
OPEN='{"state":"OPEN","headRefOid":"judged"}'
CLOSED='{"state":"CLOSED","headRefOid":"judged"}'
PUSHED='{"state":"OPEN","headRefOid":"newer"}'

# R3: one refusal, then a merge, each asked for by rebase at the judged commit.
try "$OPEN" 1 '' 0 2
test "$(grep -cxF 'api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=judged' "$T/merges")" -eq 2
# R4: five refusals turn the job red, GitHub's message in the log.
try "$OPEN" 9 '' 1 5
grep -qF 'Stand-in refusal' "$T/log"
# R5: closed or pushed to, before the first try or between two.
try "$CLOSED" 0 '' 0 0
grep -qF 'CLOSED' "$T/log"
try "$PUSHED" 0 '' 0 0
grep -qF 'newer' "$T/log"
try "$OPEN" 9 "$PUSHED" 0 1
try "$OPEN" 9 "$CLOSED" 0 1
```

## automerge-limits

R6: only an edit to `ci.yml` could give the job another permission, a checkout, a ref write or a
Dependabot comment. The one checkout is `build`'s.

```sh
grep -qzE 'automerge:([^#]|[[:space:]])*runs-on: ubuntu-latest[[:space:]]+permissions:[[:space:]]+contents: write[[:space:]]+pull-requests: read[[:space:]]+steps:[[:space:]]+- id: meta' .github/workflows/ci.yml
grep -qzE 'build:[[:space:]]+runs-on: ubuntu-latest[[:space:]]+steps:[[:space:]]+- uses: actions/checkout@' .github/workflows/ci.yml
grep -cF 'actions/checkout' .github/workflows/ci.yml | grep -qx 1
grep -cF 'git/refs' .github/workflows/ci.yml | grep -qx 0
grep -cF '@dependabot' .github/workflows/ci.yml | grep -qx 0
```

## pr-checks

R7: only an edit to `.sdlc/config.toml` could change a key.

```sh
grep -qxF 'land = "pr"' .sdlc/config.toml
grep -qxF 'direct = "admin"' .sdlc/config.toml
grep -qxF 'pr_checks = ["build"]' .sdlc/config.toml
grep -qzE '[[]git[]]([^[]|[[:space:]])*pr_checks = \["build"\]' .sdlc/config.toml
```

## docs

R8: only an edit to the prose could fail it.

```sh
grep -cF 'fast-forward' AGENTS.md | grep -qx 0
grep -qzE 'requires[[:space:]]+the[[:space:]]+`build`[[:space:]]+check' AGENTS.md
grep -qzE 'required[[:space:]]+`build`' .sdlc/SDLC.md
```
