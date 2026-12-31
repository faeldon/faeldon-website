# Evidence: build/round-2.md

> Written by factory.py from each agent session's own stream: every shell call (`Bash` or `PowerShell`) it ran, its exit and its output's last lines, for the reviewers and the person to check the reply's claims against. Never edited: `land` refuses a record it didn't write.

## Run 1

Session: 6a692837-6953-471f-808a-1bed29696c21
Task: rework

### Call 1

Command:
    cat .sdlc/work/101-automerge-required-build/reviews/round-1/verified.md; ls .sdlc/work/101-automerge-required-build; cat .sdlc/work/101-automerge-required-build/decisions.md 2>/dev/null; git status --short; sed -n 24,34p .sdlc/config.toml; sed -n 72,82p .sdlc/SDLC.md; sed -n 10,27p .github/workflows/ci.yml; git grep -nE "merges? (itself|themselves)" -- . ':!.sdlc/work'
Exit: 0
Output:
    jobs:
      build:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v4
          - uses: actions/setup-node@v4
            with:
              node-version-file: .nvmrc
              cache: npm
          - run: npm ci
          - run: npm run lint
          - run: npm run build
          # Published URLs don't move, and the built pages keep the form, kill switch and SEO tags.
          - run: npm run check:urls
          - run: npm run check:dist

      # Merges Dependabot's patch and minor npm PRs by rebase, only after build passed on this same run
    .sdlc/SDLC.md:76:minutes, with no release step in between. A pull request merges itself by rebase once the
    .sdlc/config.toml:26:# Changes land through pull requests on GitHub, which merge themselves by rebase once the required

### Call 2

Command:
    C=.sdlc/work/101-automerge-required-build/checks.md
    cat > /tmp/101-steps.sh <<'E'
    S=$(mktemp -d); mkdir -p "$S/c/.github/workflows"
    awk '/^## /{n=$2} /^```$/{on=0} on&&n=="one-build"{print} /^```sh$/{on=1}' "$1" > "$S/one.sh"
    t(){ (cd "$S/c" && sh -e "$S/one.sh" >/dev/null 2>&1) && echo "$1: pass" || echo "$1: FAIL"; }
    Y=.github/workflows/ci.yml
    cp $Y "$S/c/$Y"; t unbroken
    for s in 'npm ci' 'npm run lint' 'npm run build' 'npm run check:urls' 'npm run check:dist'; do
      L="      - run: $s" awk '$0==ENVIRON["L"]{sub(/- run/,"# - run")} {print}' $Y > "$S/c/$Y"; cmp -s $Y "$S/c/$Y" && echo "NOT BROKEN"; t "commented out $s"
      L="      - run: $s" awk '$0!=ENVIRON["L"]' $Y > "$S/c/$Y"; t "removed $s"
    done; rm -rf "$S"
    E
    echo "== before"; sh /tmp/101-steps.sh $C
    python3 - <<'E'
    def sub(p,a,b):
        s=open(p).read(); assert s.count(a)==1,(p,a); open(p,'w').write(s.replace(a,b))
    sub('.sdlc/work/101-automerge-required-build/checks.md',"run: npm run check:dist[[:space:]]+#' .github/workflows/ci.yml\n",
    "run: npm run check:dist[[:space:]]+#' .github/workflows/ci.yml\n"+''.join(f"grep -qxF '      - run: {s}' .github/workflows/ci.yml\n" for s in ['npm ci','npm run lint','npm run build','npm run check:urls','npm run check:dist']))
    sub('.sdlc/SDLC.md',"""in between. A pull request merges itself by rebase once the
    required `build` check passes. An admin's direct push to `master` deploys without waiting for it.
    CI's `automerge` job also merges Dependabot's patch and minor npm PRs (Monday mornings, and
    security fixes as they come) once `build` passes, and those deploy the same way without passing
    through this process.
    ""","""in between. A pull request that `/sdlc:close` opens merges
    itself by rebase once the required `build` check passes. An admin's direct push to `master`
    deploys without waiting for it. CI's `automerge` job also merges Dependabot's patch and minor npm
    PRs (Monday mornings, and security fixes as they come) once `build` passes, and those deploy the
    same way without passing through this process.
    """)
    sub('.sdlc/config.toml',"""# Changes land through pull requests on GitHub, which merge themselves by rebase once the required
    # build check passes, so CI runs before master deploys.
    ""","""# Changes land through pull requests on GitHub. One that /sdlc:close opens merges itself by rebase
    # once the required build check passes, so CI runs before master deploys.
    """)
    E
    echo "== after"; sh /tmp/101-steps.sh $C; rm /tmp/101-steps.sh
    git diff .sdlc/SDLC.md .sdlc/config.toml
    uv run --quiet --script <home>/projects-personal/sdlc/scripts/sdlc.py accept 101 | jq -c '[.passed, .problems, (.. | objects | select(has("command")) | {name, passed})]'
    uv run --quiet --script <home>/projects-personal/sdlc/plugins/factory/scripts/factory.py check 101 2>&1 | tail -5
    git grep -nE "merges? (itself|themselves)" -- . ':!.sdlc/work'; git status --short; git log -1 --format=%h
Exit: 0
Output:
     direct = "admin"
    +# The CI check a pull request must pass before a factory landing merges it.
    +pr_checks = ["build"]

     [review]
     # The paths behind AGENTS.md's invariants: slug derivation, the Netlify form, the service-worker
    [true,[],{"name":"one-build","passed":true},{"name":"automerge-scope","passed":true},{"name":"automerge-script","passed":true},{"name":"automerge-limits","passed":true},{"name":"pr-checks","passed":true},{"name":"docs","passed":true}]
    > faeldon-website@4.0.0 lint
    > eslint . && prettier --check .

    Checking formatting...
    All matched files use Prettier code style!
    .sdlc/config.toml:26:# Changes land through pull requests on GitHub. One that /sdlc:close opens merges itself by rebase
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/
    58ae728

