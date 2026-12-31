# Evidence: reviews/round-2/behaviour.md

> Written by factory.py from each agent session's own stream: every shell call (`Bash` or `PowerShell`) it ran, its exit and its output's last lines, for the reviewers and the person to check the reply's claims against. Never edited: `land` refuses a record it didn't write.

## Run 1

Session: be7b22f0-e8ca-4fdb-8b85-a84da92f9e6d
Task: review

### Call 1

Command:
    cd .sdlc/work/101-automerge-required-build; ls -R .; cat intent.md spec.md checks.md decisions.md 2>/dev/null; cat build/round-2.gate.md; cat reviews/round-1/behaviour.md; cd ../../..; git log --oneline 58ae728..HEAD; git diff --stat 58ae728; git status --short
Exit: 0
Output:
    Each first merge call I printed was `PUT repos/o/r/pulls/7/merge` with `merge_method=rebase` and `sha` set to the judged head.

    **Workflow file.** The YAML parses to a `push` trigger on `master` only plus an unfiltered `pull_request`, with jobs `build` and `automerge`.

    **Against GitHub, read-only.** The script's `gh pr view … --jq` expression on #98 printed `OPEN 705939372ed1e4465fac31e67f082768752b4527`. The repo allows rebase merges only, has `allow_auto_merge: false` and returns an empty ruleset list.

    I removed the scratch folder afterwards. `git status` shows the five modified files and the untracked `.sdlc/work/`.
     .github/dependabot.yml   |  4 ++--
     .github/workflows/ci.yml | 33 ++++++++++++++++++++-------------
     .sdlc/SDLC.md            |  8 +++++---
     .sdlc/config.toml        |  6 ++++--
     AGENTS.md                | 13 +++++++------
     5 files changed, 38 insertions(+), 26 deletions(-)
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/

### Call 2

Command:
    cat .sdlc/work/101-automerge-required-build/build/round-2.gate.md; git diff 58ae728; cat .sdlc/work/101-automerge-required-build/build/round-2.files .sdlc/work/101-automerge-required-build/build/round-2.md
Exit: 0
Output:
    For R1, I commented out and then removed each of the five steps on a scratch copy of `ci.yml`. The new `one-build` failed all ten times and passed on the unbroken copy.

    C2 changes only wording. The `docs` check still finds "required `build`" in `SDLC.md`.

    ## Left as it was

    - `ci.yml`, `AGENTS.md` and `dependabot.yml` are unchanged in this rework.
    - `automerge-script` still needs the person to run it at the landing, for the reasons in my last report.
    - I have no decisions to raise, and there is no `notes.md`.

    - UNTESTABLE: none

    ## Evidence

    - `one-build` against the broken copies: before the fix, 2 of 10 breaks passed; after it, none did.
    - `sdlc.py accept 101`: `passed: true`, no problems, all six checks passed.
    - `factory.py check 101`: ESLint and Prettier clean, with nothing edited after it.
    - `git grep -nE "merges? (itself|themselves)"` outside `.sdlc/work`: the only match is the narrowed `config.toml` comment. The `SDLC.md` sentence wraps between "merges" and "itself", so its diff is what shows that edit.
    - `git log -1`: `HEAD` is still `58ae728`.

### Call 3

Command:
    cat .sdlc/work/101-automerge-required-build/build/round-1.files; echo ---; shasum -a 256 .github/dependabot.yml .github/workflows/ci.yml .sdlc/SDLC.md .sdlc/config.toml AGENTS.md; echo ---; cat -n .github/workflows/ci.yml; echo ---; python3 -I -c 'import tomllib;d=tomllib.load(open(".sdlc/config.toml","rb"));print(d["git"])'; sed -n 73,82p .sdlc/SDLC.md
Exit: 0
Output:
        60	              exit 0
        61	            fi
        62	            sleep 15
        63	          done
        64	          echo "::error::GitHub refused to merge #$PR five times; its reason is above."
        65	          exit 1
    ---
    Traceback (most recent call last):
      File "<string>", line 1, in <module>
    ModuleNotFoundError: No module named 'tomllib'
    #### The path to users

    Every push to `master` deploys: Netlify builds and publishes it to james.faeldon.com within
    minutes, with no release step in between. A pull request that `/sdlc:close` opens merges
    itself by rebase once the required `build` check passes. An admin's direct push to `master`
    deploys without waiting for it. CI's `automerge` job also merges Dependabot's patch and minor npm
    PRs (Monday mornings, and security fixes as they come) once `build` passes, and those deploy the
    same way without passing through this process.

    ### Stage 6 — Maintain → `/sdlc:health`

### Call 4

Command:
    S=$(mktemp -d); mkdir "$S/bin"; export S
    python3 - > "$S/step.sh" <<'P'
    import yaml
    d=yaml.safe_load(open(".github/workflows/ci.yml"))
    print(d["jobs"]["automerge"]["steps"][-1]["run"],end="")
    P
    printf '#!/bin/sh\nif [ "$1" = pr ]; then echo "$STATE"; exit 0; fi\necho "$*" >>"$S/calls"; [ "$(wc -l <"$S/calls")" -gt "$R" ] && exit 0; echo "gh: refused (HTTP 405)" >&2; exit 1\n' > "$S/bin/gh"
    printf '#!/bin/sh\n' > "$S/bin/sleep"; chmod +x "$S"/bin/*
    for c in "OPEN abc|0" "OPEN abc|1" "OPEN abc|9" "CLOSED abc|0" "OPEN new|0"; do : >"$S/calls"; STATE="${c%|*}" R="${c#*|}" REPO=o/r PR=7 HEAD=abc PATH="$S/bin:$PATH" bash -e "$S/step.sh" >"$S/log" 2>&1; e=$?; echo "[$c] exit=$e calls=$(wc -l <"$S/calls" | tr -d ' ') last=$(tail -1 "$S/log")"; head -1 "$S/calls"; done
    rm -rf "$S"; git status --short
    gh api repos/faeldon/faeldon-website --jq .allow_auto_merge; gh api repos/faeldon/faeldon-website/rulesets
Exit: 0
Output:
    [OPEN abc|0] exit=0 calls=1 last=#7 merged by rebase at abc.
    api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=abc
    [OPEN abc|1] exit=0 calls=2 last=#7 merged by rebase at abc.
    api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=abc
    [OPEN abc|9] exit=1 calls=5 last=::error::GitHub refused to merge #7 five times; its reason is above.
    api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=abc
    [CLOSED abc|0] exit=0 calls=0 last=#7 is now CLOSED abc, not OPEN abc: nothing to land.
    [OPEN new|0] exit=0 calls=0 last=#7 is now OPEN new, not OPEN abc: nothing to land.
     M .github/dependabot.yml
     M .github/workflows/ci.yml
     M .sdlc/SDLC.md
     M .sdlc/config.toml
     M AGENTS.md
    ?? .sdlc/work/
    false
    []

### Call 5

Command:
    for p in /opt/homebrew/bin/python3 /opt/homebrew/anaconda3/bin/python; do $p -I -c 'import tomllib;print(tomllib.load(open(".sdlc/config.toml","rb"))["git"])' && break; done; git grep -n "merge themselves\|merges itself\|merge itself" -- . ':!.sdlc/work'
Exit: 0
Output:
    {'base': 'master', 'attribution': False, 'land': 'pr', 'direct': 'admin', 'pr_checks': ['build']}
    .sdlc/config.toml:26:# Changes land through pull requests on GitHub. One that /sdlc:close opens merges itself by rebase

