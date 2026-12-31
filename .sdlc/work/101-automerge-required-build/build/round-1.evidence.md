# Evidence: build/round-1.md

> Written by factory.py from each agent session's own stream: every shell call (`Bash` or `PowerShell`) it ran, its exit and its output's last lines, for the reviewers and the person to check the reply's claims against. Never edited: `land` refuses a record it didn't write.

## Run 1

Session: 6a692837-6953-471f-808a-1bed29696c21
Task: build

### Call 1

Command:
    cd .sdlc/work/101-automerge-required-build && ls -la && cat *.md; cd ../../..; git status --short; git log --oneline | head -5; cat .github/workflows/ci.yml .github/dependabot.yml; ls; ls scripts .sdlc
Exit: 0
Output:
    node_modules
    package-lock.json
    package.json
    public
    README.md
    scripts
    src
    tsconfig.json
    .sdlc:
    config.toml
    reports
    REVIEW.md
    SDLC.md
    setup.json
    work

    scripts:
    check-dist.mjs
    check-urls.mjs
    expected-urls.txt

### Call 2

Command:
    git grep -nIi -E "automerge|auto-merge|branch protection|ruleset|fast-forward|required (check|status)" -- . ':!package-lock.json' ':!.sdlc/work/101-automerge-required-build' | cut -c1-300 | head -60; cat package.json; ls docs README.md; cat .sdlc/*.toml
Exit: 0
Output:
    base = "master"
    # Commits and pull requests don't name the agent; .claude/settings.json blanks its attribution.
    attribution = false
    # Changes land through pull requests on GitHub, merged there with "Rebase and merge", so CI runs
    # before master deploys.
    land = "pr"
    # An admin may also land a change directly: close offers it beside the pull request each time. It
    # deploys without waiting for CI.
    direct = "admin"

    [review]
    # The paths behind AGENTS.md's invariants: slug derivation, the Netlify form, the service-worker
    # kill switch, the deploy config and CI. Every change to one gets ship's deep review.
    sensitive = ["src/lib/posts.ts", "src/pages/contact.astro", "public/sw.js", "netlify.toml", ".github/workflows/"]
    # A service worker that reaches visitors stays installed after a revert; recovery is a new
    # kill-switch deploy, not git.
    irreversible = ["public/sw.js"]

    [register]
    backend = "issues"

### Call 3

Command:
    sed -n 20,110p .sdlc/SDLC.md; git grep -nE "CI |ci\.yml|pull request|Dependabot|dependabot|build" README.md CONTRIBUTING.md; ls node_modules | grep -i yaml; ls node_modules/yaml/package.json node_modules/js-yaml/package.json; which python3 node uv shellcheck actionlint; python3 --version; ls .sdlc/work/101-automerge-required-build/runs; cat .prettierignore
Exit: 0
Output:
    <home>/.nvm/versions/node/v24.24.0/bin/node
    <home>/.local/bin/uv
    /opt/homebrew/anaconda3/bin/shellcheck
    actionlint not found
    Python 3.9.18
    builder.sessions
    costs.jsonl
    machine-use.jsonl
    session-start.jsonl
    spec-draft.md
    spec-questions.md
    spec-writer.sessions
    # Posts keep their words and formatting as written.
    blog/
    dist/
    .astro/
    .sdlc/
    .claude/
    *.md
    package-lock.json

### Call 4

Command:
    cd <home>/projects-personal/sdlc/plugins && grep -rnilE "read.?only.{0,20}list|readonly" --include=*.py . | head; grep -rn "^#* .*[Aa]cceptance" --include=*.md . | head; grep -rnE "def .*(readonly|read_only|safe_check|accept|refus)" --include=*.py . | grep -v test | head -40
Exit: 0
Output:
    factory/scripts/factory.py:2762:def train_refusal(root: Path, folder: Path) -> str | None:
    factory/scripts/factory.py:4263:def _settle_refusal(
    factory/scripts/factory.py:4284:def _supersede_refusal(ledger: list[dict], target: str, new: str) -> str | None:
    factory/scripts/factory.py:4938:def _take_refusal(entry: dict | None, target: str, carried: set[str]) -> str | None:
    factory/scripts/factory.py:7016:def _unvouched_refusal(root: Path, folder: Path, path: Path) -> str | None:
    factory/scripts/factory.py:7174:def fable_refusals(root: Path, stage: str | None, start: dict) -> list[str]:
    factory/scripts/factory.py:7897:def by_refusal(root: Path, by: str | None) -> str | None:
    factory/scripts/factory.py:9576:def append_instruction(root: Path, row: dict, refuse=None) -> dict:
    factory/scripts/factory.py:9628:def _agent_refusal(what: str) -> str | None:
    factory/scripts/factory.py:9634:def _rank_refusal(rank: str | None, clear: bool = False) -> tuple[int | None, str | None]:
    factory/scripts/factory.py:9772:    def refuse(rows: list[dict]) -> str | None:
    factory/scripts/factory.py:9834:    def refuse(rows: list[dict]) -> str | None:
    factory/scripts/factory.py:10337:def prompt_refusal(task: str) -> str | None:
    factory/scripts/factory.py:11914:def _refused_for_room(call: dict) -> bool:
    factory/scripts/factory.py:11941:def _refused_outside(call: dict) -> bool:
    factory/scripts/factory.py:13784:    def refuse(why: str) -> int:
    factory/scripts/factory.py:13955:def accept_path(folder: Path) -> Path:
    factory/scripts/factory.py:13972:def accept_build(root: Path, folder: Path) -> str:
    factory/scripts/factory.py:13994:def _accept_by() -> str | None:
    Shell cwd was reset to <path-to-clone>/.claude/worktrees/101-automerge-required-build

### Call 5

Command:
    cd <home>/projects-personal/sdlc/plugins/factory/scripts && sed -n 2380,2886p landing.py
Exit: 0
Output:
        for c in out["changed"]:
            if why := read_only_command(c["command"], tree):
                out["off_list"].append({**c, "why": why})
        if out["off_list"]:
            listed = "; ".join(f"{c['name']}: `{c['command']}` ({c['why']})" for c in out["off_list"])
            return {**out, "why": f"{CHANGED}, and a changed check isn't read-only: {listed}"}
        path = factory.land_checks_path(folder, factory.land_round(folder) or 1)
        # A reply the script didn't file is none (764): the approver is asked again.
        record = read_checks_record(path) if factory.vouched(tree, folder, path) else None
        if record is None or record["judged"] != sha[:16]:
            return {**out, "step": "checks", "why": f"{CHANGED}: the approver judges what changed"}
        if record["answer"] == "HARMLESS":
            why = f"{CHANGED}: read-only by the list, and judged harmless by the approver"
            return {**out, "clear": True, "why": why}
        said = record["said"][:300] or "no reasons given"
        if record["answer"] is None:
            said = ("its reply holds no CHECKS: HARMLESS or CHECKS: ESCALATE the script reads "
                    "(first, or the only answer it gives)")  # fmt: skip
        return {**out, "why": f"{CHANGED}, and the approver didn't clear it: {said}"}
    Shell cwd was reset to <path-to-clone>/.claude/worktrees/101-automerge-required-build

### Call 6

Command:
    cd <home>/projects-personal/sdlc/plugins; grep -n "retire_nits\|def cmd_check\b" factory/scripts/*.py | head; find . -name sdlc.py | head; S=$(find . -name sdlc.py | head -1); grep -nE "^def (acceptance|cmd_accept|run_check|_accept)|SDLC_BASE" $S | head -20; cd <path-to-clone>/.claude/worktrees/101-automerge-required-build; git grep -nE "every push|push and|CI " -- .sdlc AGENTS.md README.md .claude; grep -n "retire\|Retire" .sdlc/SDLC.md; bash --version | head -1; ls /bin/sh; grep --version; echo x | grep -qzE 'x' && echo z-ok
Exit: 0
Output:
    factory/scripts/landing.py:2593:def retire_nits(folder: Path, ids: list[str]) -> None:
    factory/scripts/landing.py:3514:            retire_nits(folder, nits)
    factory/scripts/landing.py:3538:            retire_nits(folder, nits)
    .sdlc/SDLC.md:16:Netlify builds and deploys every push to `master`, so a change CI didn't see go green is tested
    .sdlc/SDLC.md:43:worktree. It needs Node 24 (`.nvmrc`), the version CI and Netlify use.
    .sdlc/SDLC.md:69:  `npm run check:urls && npm run check:dist` check the output the way CI does.
    .sdlc/config.toml:4:# The gate /sdlc:ship runs: ESLint and Prettier, the first step CI runs.
    .sdlc/config.toml:10:# A fresh worktree has no node_modules; install them from the lockfile, as CI does.
    .sdlc/config.toml:26:# Changes land through pull requests on GitHub, merged there with "Rebase and merge", so CI runs
    AGENTS.md:4:with the design of the LekoArts minimal blog starter. Netlify builds and deploys every push to
    AGENTS.md:22:There are no unit tests. CI (`.github/workflows/ci.yml`) runs lint, build and both checks on every
    AGENTS.md:23:push and pull request.
    README.md:56:Needs Node 24 (`.nvmrc`). Before pushing, run what CI runs:
    GNU bash, version 3.2.57(1)-release (arm64-apple-darwin26)
    /bin/sh
    ugrep 7.8.4 aarch64-apple-macosx +neon/AArch64; -P:pcre2jit; -z:zlib,bzip2,zstd,brotli,7z,tar/pax/cpio/zip
    License: BSD-3-Clause; ugrep user manual: <https://ugrep.com>
    Written by Robert van Engelen and others: <https://github.com/Genivia/ugrep>
    Ugrep utilizes the RE/flex regex library: <https://github.com/Genivia/RE-flex>
    z-ok

### Call 7

Command:
    sed -n 8,19p .sdlc/SDLC.md; find <home>/projects-personal/sdlc -name "sdlc.py" -not -path "*/worktrees/*" | head; sh -c 'command -v grep; grep --version; printf "a\n  b\n" | grep -qzE "a[[:space:]]+b" && echo ok'; grep -n "^def \|^    def " $(find <home>/projects-personal/sdlc -name "sdlc.py" -not -path "*/worktrees/*" | head -1) | grep -i accept
Exit: 0
Output:
    > for this repo; delete a prompt to keep what the guide says.

    ## The point of the process

    ### The failure it stops

    A push to `master` that breaks the live site at james.faeldon.com, or moves a published post's URL.

    Netlify builds and deploys every push to `master`, so a change CI didn't see go green is tested
    first in production. A post's URL comes from its frontmatter `slug` or, failing that, its
    `title`. Editing a title looks like a typo fix and silently breaks every inbound
    link and search result for that post.
    <home>/projects-personal/sdlc/scripts/sdlc.py
    /usr/bin/grep
    grep (BSD grep, GNU compatible) 2.6.0-FreeBSD
    ok
    2347:def acceptance(folder: Path) -> dict:
    4793:def _accept_base(root: Path, checkout: Path, given: str | None) -> tuple[str | None, str | None]:
    4815:def cmd_accept(root: Path, ident: str, base: str | None = None) -> int:
    4910:def cli_accept(root: Path, home: Path, args) -> int:

### Call 8

Command:
    cat > .sdlc/work/101-automerge-required-build/checks.md <<'EOF'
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
    grep -qzE '- run: npm ci[[:space:]]+- run: npm run lint[[:space:]]+- run: npm run build[[:space:]]+#[^-]*- run: npm run check:urls[[:space:]]+- run: npm run check:dist[[:space:]]+#' .github/workflows/ci.yml
    ```

    ## automerge-scope

    R2: only an edit to the job could widen what it lands. Each pattern spans whole neighbouring lines,
    so a condition removed, commented out or joined by another update type fails it. A `.` stands for
    each single quote.

    ```sh
    grep -qzE 'automerge:[[:space:]]+needs: build[[:space:]]+if: github.event_name == .pull_request. && github.event.pull_request.user.login == .dependabot\[bot\].[[:space:]]+runs-on:' .github/workflows/ci.yml
    grep -qzE '- if: >-[[:space:]]+steps.meta.outputs.package-ecosystem == .npm_and_yarn. &&[[:space:]]+[(]steps.meta.outputs.update-type == .version-update:semver-patch. [|][|][[:space:]]+steps.meta.outputs.update-type == .version-update:semver-minor.[)][[:space:]]+env:' .github/workflows/ci.yml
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
    grep -qzE 'automerge:[^#]*runs-on: ubuntu-latest[[:space:]]+permissions:[[:space:]]+contents: write[[:space:]]+pull-requests: read[[:space:]]+steps:[[:space:]]+- id: meta' .github/workflows/ci.yml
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
    grep -qzE '\[git\][^[]*pr_checks = \["build"\]' .sdlc/config.toml
    ```

    ## docs

    R8: only an edit to the prose could fail it.

    ```sh
    grep -cF 'fast-forward' AGENTS.md | grep -qx 0
    grep -qzE 'ruleset[[:space:]]+requires[[:space:]]+the[[:space:]]+`build`[[:space:]]+check' AGENTS.md
    grep -qzE 'required[[:space:]]+`build`' .sdlc/SDLC.md
    ```
    EOF
    cat > /tmp/101-run.sh <<'EOF'
    # usage: run.sh <checks.md> ; runs each section from cwd
    f=$1; d=$(mktemp -d)
    awk -v d="$d" '/^## /{n=$2} /^```$/{on=0} on{print > (d "/" n ".sh")} /^```sh$/{on=1}' "$f"
    for s in "$d"/*.sh; do if sh -e "$s" >"$s.log" 2>&1; then echo "PASS $(basename $s .sh)"; else echo "FAIL $(basename $s .sh)"; [ -n "$V" ] && tail -5 "$s.log"; fi; done
    EOF
    sh /tmp/101-run.sh .sdlc/work/101-automerge-required-build/checks.md
Exit: 1
Output:
    FAIL automerge-limits
    FAIL automerge-scope
    FAIL automerge-script
    FAIL docs
    FAIL one-build
    FAIL pr-checks

### Call 9

Command:
    python3 - <<'E'
    p='.sdlc/work/101-automerge-required-build/checks.md'
    s=open(p).read()
    s=s.replace("grep -qzE '- run","grep -qzE '[-] run").replace("grep -qzE '- if","grep -qzE '[-] if")
    open(p,'w').write(s)
    E
    V=1 sh /tmp/101-run.sh .sdlc/work/101-automerge-required-build/checks.md
Exit: 0
Output:
    FAIL automerge-limits
    PASS automerge-scope
    FAIL automerge-script
    FAIL docs
    FAIL one-build
    FAIL pr-checks

### Call 10

Command:
    python3 - <<'E'
    def sub(p, pairs):
        s=open(p).read()
        for a,b in pairs:
            assert s.count(a)==1,(p,a,s.count(a))
            s=s.replace(a,b)
        open(p,'w').write(s)
    def between(p,start,end,new):
        s=open(p).read(); i=s.index(start); j=s.index(end,i)
        open(p,'w').write(s[:i]+new+s[j:])

    ci='.github/workflows/ci.yml'
    sub(ci,[("  push:\n  pull_request:\n","  push:\n    branches: [master]\n  pull_request:\n"),
     ("      pull-requests: write\n","      pull-requests: read\n"),
     ("          BASE: ${{ github.event.pull_request.base.ref }}\n          TESTED: ${{ github.sha }}\n",
      "          HEAD: ${{ github.event.pull_request.head.sha }}\n")])
    between(ci,"  # Lands Dependabot's","  automerge:\n","""  # Merges Dependabot's patch and minor npm PRs by rebase, only after build passed on this same run
      # and only at the head commit this run judged. It merges rather than turning on auto-merge, which
      # GitHub refuses once nothing blocks the PR. master deploys on every push.
      # It never checks out or runs the PR's code. Actions updates edit workflow files, which
      # GITHUB_TOKEN can't push, so they wait for a person, as majors do.
    """)
    s=open(ci).read(); i=s.index("        run: |\n")
    script='''for try in 1 2 3 4 5; do
      now=$(gh pr view "$PR" --repo "$REPO" --json state,headRefOid --jq '.state + " " + .headRefOid')
      if [ "$now" != "OPEN $HEAD" ]; then
        echo "#$PR is now $now, not OPEN $HEAD: nothing to land."
        exit 0
      fi
      if gh api -X PUT "repos/$REPO/pulls/$PR/merge" -f merge_method=rebase -f sha="$HEAD"; then
        echo "#$PR merged by rebase at $HEAD."
        exit 0
      fi
      sleep 15
    done
    echo "::error::GitHub refused to merge #$PR five times; its reason is above."
    exit 1
    '''
    open(ci,'w').write(s[:i]+"        run: |\n"+''.join(' '*10+l+'\n' for l in script.splitlines()))

    between('.github/dependabot.yml',"# Dependency updates.","# The cooldown","""# Dependency updates. CI's automerge job (.github/workflows/ci.yml) merges the patch and minor npm
    # PRs once build passes on them; majors and Actions updates wait for a person.
    """)
    between('.sdlc/config.toml',"# Changes land through",'land = "pr"',"""# Changes land through pull requests on GitHub, which merge themselves by rebase once the required
    # build check passes, so CI runs before master deploys.
    """)
    sub('.sdlc/config.toml',[('direct = "admin"\n','''direct = "admin"
    # The CI check a pull request must pass before a factory landing merges it.
    pr_checks = ["build"]
    ''')])
    between('.sdlc/SDLC.md',"Every push to `master` deploys:","### Stage 6","""Every push to `master` deploys: Netlify builds and publishes it to james.faeldon.com within
    minutes, with no release step in between. A pull request merges itself by rebase once the
    required `build` check passes. An admin's direct push to `master` deploys without waiting for it.
    CI's `automerge` job also merges Dependabot's patch and minor npm PRs (Monday mornings, and
    security fixes as they come) once `build` passes, and those deploy the same way without passing
    through this process.

    """)
    a='AGENTS.md'
    sub(a,[("""CI (`.github/workflows/ci.yml`) runs lint, build and both checks on every
    push and pull request.""","""CI (`.github/workflows/ci.yml`) runs lint, build and both checks, as its
    `build` job, on every pull request and every push to `master`."""),
    ("""- **`master` is production.** Anything merged there deploys immediately; it must lint, build and
      pass both checks.
    ""","""- **`master` is production.** Anything merged there deploys immediately; it must lint, build and
      pass both checks. A ruleset on GitHub requires the `build` check before a pull request merges;
      admins may bypass it, and a direct push deploys without waiting for it.
    """)])
    between(a,"  CI's `automerge` job lands","\n## Invariants","""  CI's `automerge` job merges the patch and minor npm ones by rebase once `build` passes, and
      Dependabot rebases one that conflicts with `master` itself. Majors and GitHub Actions updates
      wait for a person.
    """)
    E
    git diff; V=1 sh /tmp/101-run.sh .sdlc/work/101-automerge-required-build/checks.md; npx prettier --check .github; awk '/run: \|/{r=1;next} r' .github/workflows/ci.yml | shellcheck -s bash -
Exit: 1
Stages: 0 1
Output:
    +  pass both checks. A ruleset on GitHub requires the `build` check before a pull request merges;
    +  admins may bypass it, and a direct push deploys without waiting for it.
     - **The contact form stays Netlify-detectable.** Keep `name="contact-form"`, `data-netlify`,
       the `bot-field` honeypot, the hidden `form-name` input and `action="/success"` in
       `src/pages/contact.astro`.
    FAIL automerge-limits
    PASS automerge-scope
    PASS automerge-script
    FAIL docs
    FAIL one-build
    FAIL pr-checks
    Checking formatting...
    All matched files use Prettier code style!

    In - line 1:
              for try in 1 2 3 4 5; do
              ^-^ SC2034 (warning): try appears unused. Verify use (or export if used externally).

    For more information:
      https://www.shellcheck.net/wiki/SC2034 -- try appears unused. Verify use (o...

### Call 11

Command:
    d=$(mktemp -d); awk -v d="$d" '/^## /{n=$2} /^```$/{on=0} on{print > (d "/" n ".sh")} /^```sh$/{on=1}' .sdlc/work/101-automerge-required-build/checks.md
    for n in one-build automerge-limits docs pr-checks; do echo "== $n"; sh -ex $d/$n.sh 2>&1 | tail -2 | cut -c1-250; done; sh -c 'printf "a\nb\n" > /tmp/101z; grep -qzE "a[[:space:]]+b" /tmp/101z; echo $?; grep -qzE "a[^x]*b" /tmp/101z; echo $?;  grep -czE "requires" AGENTS.md;  grep -czE "ruleset[[:space:]]+on" AGENTS.md; grep -czE "ruleset on GitHub requires" AGENTS.md'
Exit: 0
Output:
    == one-build
    + grep -qzE 'on:[[:space:]]+push:[[:space:]]+branches: \[master\][[:space:]]+pull_request:[[:space:]]+permissions:[[:space:]]+contents: read[[:space:]]+jobs:[[:space:]]+build:[[:space:]]+runs-on: ubuntu-latest[[:space:]]+steps:' .github/wor
    + grep -qzE '[-] run: npm ci[[:space:]]+- run: npm run lint[[:space:]]+- run: npm run build[[:space:]]+#[^-]*- run: npm run check:urls[[:space:]]+- run: npm run check:dist[[:space:]]+#' .github/workflows/ci.yml
    == automerge-limits
    + grep -qzE 'automerge:[^#]*runs-on: ubuntu-latest[[:space:]]+permissions:[[:space:]]+contents: write[[:space:]]+pull-requests: read[[:space:]]+steps:[[:space:]]+- id: meta' .github/workflows/ci.yml
    == docs
    + grep -qx 0
    + grep -qzE 'ruleset[[:space:]]+requires[[:space:]]+the[[:space:]]+`build`[[:space:]]+check' AGENTS.md
    == pr-checks
    + grep -qxF 'pr_checks = ["build"]' .sdlc/config.toml
    + grep -qzE '\[git\][^[]*pr_checks = \["build"\]' .sdlc/config.toml
    0
    1
    1
    1
    1

### Call 12

Command:
    python3 - <<'E'
    p='.sdlc/work/101-automerge-required-build/checks.md'
    s=open(p).read()
    for a,b in [("#[^-]*- run","#([^-]|[[:space:]])*- run"),("automerge:[^#]*runs-on","automerge:([^#]|[[:space:]])*runs-on"),
     (r"\[git\][^[]*pr_checks",r"[[]git[]]([^[]|[[:space:]])*pr_checks"),
     ("'ruleset[[:space:]]+requires[[:space:]]+the[[:space:]]+`build`[[:space:]]+check'","'requires[[:space:]]+the[[:space:]]+`build`[[:space:]]+check'")]:
        assert s.count(a)==1,a
        s=s.replace(a,b)
    open(p,'w').write(s)
    p='AGENTS.md'; s=open(p).read()
    a="""merges the patch and minor npm ones by rebase once `build` passes, and
      Dependabot rebases one that conflicts with `master` itself. Majors and GitHub Actions updates
      wait for a person."""
    assert a in s
    s=s.replace(a,"""merges the patch and minor npm ones by rebase once `build` passes; when
      one conflicts with `master`, Dependabot rebases it without being asked. Majors and GitHub Actions
      updates wait for a person.""")
    open(p,'w').write(s)
    E
    C=$PWD/.sdlc/work/101-automerge-required-build/checks.md
    V=1 sh /tmp/101-run.sh $C
    echo "== mutations, on copies"
    W=/tmp/101-mut
    mut(){ # label file python-expr(old,new)
     rm -rf $W; mkdir -p $W/.github/workflows $W/.sdlc; cp .github/workflows/ci.yml $W/.github/workflows/; cp .sdlc/config.toml .sdlc/SDLC.md $W/.sdlc/; cp AGENTS.md $W/
     python3 - "$W/$2" "$3" "$4" <<'E'
    import sys
    p,a,b=sys.argv[1:]; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b))
    E
     echo "-- $1: $(cd $W && sh /tmp/101-run.sh $C | grep FAIL | tr '\n' ' ')"; }
    Y=.github/workflows/ci.yml
    mut "push unfiltered" $Y $'    branches: [master]\n' ''
    mut "job renamed" $Y $'  build:\n' $'  tests:\n'
    mut "check:dist dropped" $Y $'      - run: npm run check:dist\n' ''
    mut "needs gone" $Y $'    needs: build\n' ''
    mut "needs commented" $Y '    needs: build' '    # needs: build'
    mut "author gone" $Y " && github.event.pull_request.user.login == 'dependabot[bot]'" ''
    mut "major added" $Y "semver-minor')" "semver-minor' || steps.meta.outputs.update-type == 'version-update:semver-major')"
    mut "squash" $Y merge_method=rebase merge_method=squash
    mut "no sha" $Y ' -f sha="$HEAD"' ''
    mut "merge ref sha" $Y '${{ github.event.pull_request.head.sha }}' '${{ github.sha }}'
    mut "one try" $Y '1 2 3 4 5' '1'
    mut "six tries" $Y '1 2 3 4 5' '1 2 3 4 5 6'
    mut "green on refusal" $Y $'          exit 1\n' $'          exit 0\n'
    mut "message hidden" $Y 'sha="$HEAD"; then' 'sha="$HEAD" 2>/dev/null; then'
    mut "no state guard" $Y '"$now" != "OPEN $HEAD"' '"${now#* }" != "$HEAD"'
    mut "no head guard" $Y '"$now" != "OPEN $HEAD"' '"${now% *}" != "OPEN"'
    mut "guard red" $Y $'to land."\n              exit 0' $'to land."\n              exit 1'
    mut "PR write" $Y 'pull-requests: read' 'pull-requests: write'
    mut "extra perm" $Y $'pull-requests: read\n' $'pull-requests: read\n      issues: write\n'
    mut "checkout in job" $Y $'      - id: meta\n' $'      - uses: actions/checkout@v4\n      - id: meta\n'
    mut "direct changed" .sdlc/config.toml 'direct = "admin"' 'direct = "off"'
    mut "pr_checks off" .sdlc/config.toml 'pr_checks = ["build"]' '# pr_checks = ["build"]'
    mut "agents rule gone" AGENTS.md 'requires the `build` check' 'wants a check'
    mut "sdlc rule gone" .sdlc/SDLC.md 'required `build`' '`build`'
    git status --short
Exit: 0
Output:
    -- one try: FAIL automerge-script
    -- six tries: FAIL automerge-script
    -- green on refusal: FAIL automerge-script
    -- message hidden: FAIL automerge-script
    -- no state guard: FAIL automerge-script
    -- no head guard: FAIL automerge-script
    -- guard red: FAIL automerge-script
    -- PR write: FAIL automerge-limits
    -- extra perm: FAIL automerge-limits
    -- checkout in job: FAIL automerge-limits
    -- direct changed: FAIL pr-checks
    -- pr_checks off: FAIL pr-checks
    -- agents rule gone: FAIL docs
    -- sdlc rule gone: FAIL docs
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/

### Call 13

Command:
    cd <home>/projects-personal/sdlc/plugins/factory/scripts && sed -n 1,30p factory.py | head -30; cat > /tmp/101-list.py <<'E'
    import sys,re
    from pathlib import Path
    sys.path.insert(0,'<home>/projects-personal/sdlc/plugins/factory/scripts')
    sys.dont_write_bytecode=True
    import landing
    w=Path('<path-to-clone>/.claude/worktrees/101-automerge-required-build')
    t=(w/'.sdlc/work/101-automerge-required-build/checks.md').read_text()
    for n,b in re.findall(r'^## (\S+)\n.*?^```sh\n(.*?)^```',t,re.S|re.M): print(n,'->',landing.read_only_command(b,w) or 'passes')
    E
    uv run --quiet --python 3.12 python -B /tmp/101-list.py
Exit: 0
Output:
    close and core's tune figures keep one implementation. And every run loads `run_records.py`, the
    one reader of a run's records, from beside that `sdlc.py`, through `sdlc_path()`, as it starts
    (495): core reads the records with the same module, so a record is parsed in one place. Without
    the `sdlc` of its own version beside it, no command runs.

        uv run --script factory.py config
        uv run --script factory.py start 008 --for build
        uv run --script factory.py seed 2026-12-04-34
        uv run --script factory.py start 2026-12-04-34 --for build
        uv run --script factory.py open-seed 2026-12-04-34
        uv run --script factory.py fresh 008
        uv run --script factory.py decisions 008
        uv run --script factory.py ask 008 --answered D2,D3
    one-build -> an empty command between separators
    automerge-scope -> an empty command between separators
    automerge-script -> `$` outside single quotes
    automerge-limits -> an empty command between separators
    pr-checks -> an empty command between separators
    docs -> an empty command between separators
    Shell cwd was reset to <path-to-clone>/.claude/worktrees/101-automerge-required-build

### Call 14

Command:
    sed -i '' 's/read_only_command(b,w)/read_only_command(b.strip(),w)/' /tmp/101-list.py; uv run --quiet --python 3.12 python -B /tmp/101-list.py
    uv run --quiet --script <home>/projects-personal/sdlc/scripts/sdlc.py accept 101 2>&1 | tail -40
    git grep -nE "every push|automerge|fast-forward|Rebase and merge|once build|required" -- AGENTS.md README.md CONTRIBUTING.md .sdlc/SDLC.md .sdlc/REVIEW.md .sdlc/config.toml .github; git status --short
Exit: 0
Output:
    .github/ISSUE_TEMPLATE/sdlc-request.yml:13:      required: true
    .github/dependabot.yml:1:# Dependency updates. CI's automerge job (.github/workflows/ci.yml) merges the patch and minor npm
    .github/dependabot.yml:2:# PRs once build passes on them; majors and Actions updates wait for a person.
    .github/workflows/ci.yml:29:  # GitHub refuses once nothing blocks the PR. master deploys on every push.
    .github/workflows/ci.yml:32:  automerge:
    .sdlc/SDLC.md:16:Netlify builds and deploys every push to `master`, so a change CI didn't see go green is tested
    .sdlc/SDLC.md:35:- **Astro or MDX major upgrades.** CI's `automerge` job leaves Dependabot's majors unmerged on
    .sdlc/SDLC.md:77:required `build` check passes. An admin's direct push to `master` deploys without waiting for it.
    .sdlc/SDLC.md:78:CI's `automerge` job also merges Dependabot's patch and minor npm PRs (Monday mornings, and
    .sdlc/config.toml:26:# Changes land through pull requests on GitHub, which merge themselves by rebase once the required
    AGENTS.md:4:with the design of the LekoArts minimal blog starter. Netlify builds and deploys every push to
    AGENTS.md:23:`build` job, on every pull request and every push to `master`.
    AGENTS.md:50:  CI's `automerge` job merges the patch and minor npm ones by rebase once `build` passes; when
    CONTRIBUTING.md:37:> suitable, include the steps required to reproduce the bug.
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/

### Call 15

Command:
    npm run build 2>&1 | tail -8 && npm run check:urls 2>&1 | tail -4 && npm run check:dist 2>&1 | tail -4; echo "exit ${pipestatus[*]}"; git status --short
Exit: 0
Output:
    10:31:31 [build] ✓ Completed in 546ms.
    10:31:31 [@astrojs/sitemap] `sitemap-index.xml` created at `dist`
    10:31:31 [build] 16 page(s) built in 923ms
    10:31:31 [build] Complete!
    > faeldon-website@4.0.0 check:urls
    > node scripts/check-urls.mjs

    16/16 published URLs present in dist/
    ok   090-R dist/tracking-covid-19-cost-of-assistance-in-the-philippines/index.html breadcrumb @ids end in /
    ok   090-R dist/tracking-covid-19-cost-of-assistance-in-the-philippines/index.html has no heading permalink icon
    ok   090-R dist/tracking-covid-19-cost-of-assistance-in-the-philippines/index.html post headings all have ids
    all checks passed
    exit 0 0
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/

### Call 16

Command:
    rm -rf /tmp/101-mut /tmp/101-run.sh /tmp/101-list.py /tmp/101z; uv run --quiet --script <home>/projects-personal/sdlc/plugins/factory/scripts/factory.py check 101 2>&1 | tail -15; git status --short; git log -1 --format=%h; ls .sdlc/work/101-automerge-required-build
Exit: 0
Output:
    > faeldon-website@4.0.0 lint
    > eslint . && prettier --check .

    Checking formatting...
    All matched files use Prettier code style!
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/
    58ae728
    checks.md
    intent.md
    plan.md
    runs
    spec.md

## Run 2

Session: 6a692837-6953-471f-808a-1bed29696c21
Task: fix

### Call 1

Command:
    R=$PWD; S=$(mktemp -d)
    awk -v d="$S" '/^## /{n=$2} /^```$/{on=0} on{print > (d "/" n ".sh")} /^```sh$/{on=1}' .sdlc/work/101-automerge-required-build/checks.md
    run(){ if (cd "$1" && sh -e "$S/$2.sh" >/dev/null 2>&1); then echo pass; else echo FAIL; fi; }
    fresh(){ rm -rf "$S/c"; mkdir -p "$S/c/.github/workflows" "$S/c/.sdlc"; cp .github/workflows/ci.yml "$S/c/.github/workflows/"; cp .sdlc/config.toml "$S/c/.sdlc/"; }
    echo "worktree automerge-script: $(run "$R" automerge-script)"
    fresh; echo "copy limits: $(run "$S/c" automerge-limits), pr-checks: $(run "$S/c" pr-checks)"
    echo '          gh api -X PATCH "repos/$REPO/git/refs/heads/master"' >> "$S/c/.github/workflows/ci.yml"; echo "git/refs added: $(run "$S/c" automerge-limits)"
    fresh; echo '          gh pr comment "$PR" --body "@dependabot rebase"' >> "$S/c/.github/workflows/ci.yml"; echo "@dependabot added: $(run "$S/c" automerge-limits)"
    fresh; awk '{ if ($0 == "land = \"pr\"") print "land = \"local\""; else print }' .sdlc/config.toml > "$S/c/.sdlc/config.toml"; echo "land changed: $(run "$S/c" pr-checks)"
    rm -rf "$S"
    uv run --quiet --script <home>/projects-personal/sdlc/scripts/sdlc.py accept 101 | jq -c '[.passed, .problems, (.. | objects | select(has("command")) | {name, passed})]'
    git status --short; git log -1 --format=%h
    grep -n "^READ_ONLY_PROGRAMS" -A1 <home>/projects-personal/sdlc/plugins/factory/scripts/landing.py
Exit: 0
Output:
    worktree automerge-script: pass
    copy limits: pass, pr-checks: pass
    git/refs added: FAIL
    @dependabot added: FAIL
    land changed: FAIL
    [true,[],{"name":"one-build","passed":true},{"name":"automerge-scope","passed":true},{"name":"automerge-script","passed":true},{"name":"automerge-limits","passed":true},{"name":"pr-checks","passed":true},{"name":"docs","passed":true}]
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/
    58ae728
    2617:READ_ONLY_PROGRAMS = frozenset({"grep", "ugrep", "cat", "head", "tail", "wc", "test", "[", "true",
    2618-                                "false", "git"})  # fmt: skip

