ACCEPT: PASS

## Attempt 1

Held: automerge-script: `grep -qF 'HEAD: ${{ github.event.pull_request.head.sha }}' .github/workflows/ci.yml T=$(mktemp -d) trap 'rm -rf "$T"' EXIT export T mkdir "$T/bin" awk '/^ [a-z]/ { job = ($1 == "automerge:"); run = 0 } run && NF && !/^ / { run = 0 } run { print substr($0, 11) } job && /^ run: [|]$/ { run = 1 }' .github/workflows/ci.yml > "$T/step.sh" test -s "$T/step.sh" cat > "$T/bin/gh" <<'GH' #!/bin/sh case "$1 $2" in 'pr view') while [ $# -gt 1 ] && [ "$1" != --jq ]; do shift; done jq -r "$2" "$T/pr.json" ;; 'api -X') echo "$*" >> "$T/merges" [ "$(wc -l < "$T/merges")" -gt "$REFUSALS" ] && exit 0 [ -z "$THEN" ] || echo "$THEN" > "$T/pr.json" echo 'gh: Stand-in refusal (HTTP 405)' >&2 exit 1 ;; *) echo "unexpected: gh $*" >&2; exit 1 ;; esac GH printf '#!/bin/sh\n' > "$T/bin/sleep" chmod +x "$T/bin/gh" "$T/bin/sleep" # try <the PR now> <refusals> <the PR after a refusal> <exit wanted> <merge calls wanted> try() { echo "$1" > "$T/pr.json" : > "$T/merges" code=0 REFUSALS=$2 THEN=$3 REPO=o/r PR=7 HEAD=judged PATH="$T/bin:$PATH" \ bash -e "$T/step.sh" > "$T/log" 2>&1 || code=1 cat "$T/log" test "$code" -eq "$4" test "$(wc -l < "$T/merges")" -eq "$5" } OPEN='{"state":"OPEN","headRefOid":"judged"}' CLOSED='{"state":"CLOSED","headRefOid":"judged"}' PUSHED='{"state":"OPEN","headRefOid":"newer"}' # R3: one refusal, then a merge, each asked for by rebase at the judged commit. try "$OPEN" 1 '' 0 2 test "$(grep -cxF 'api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=judged' "$T/merges")" -eq 2 # R4: five refusals turn the job red, GitHub's message in the log. try "$OPEN" 9 '' 1 5 grep -qF 'Stand-in refusal' "$T/log" # R5: closed or pushed to, before the first try or between two. try "$CLOSED" 0 '' 0 0 grep -qF 'CLOSED' "$T/log" try "$PUSHED" 0 '' 0 0 grep -qF 'newer' "$T/log" try "$OPEN" 9 "$PUSHED" 0 1 try "$OPEN" 9 "$CLOSED" 0 1` isn't read-only: `$` outside single quotes
Build: 9e88747793338111
By: precheck

- held: automerge-script: `grep -qF 'HEAD: ${{ github.event.pull_request.head.sha }}' .github/workflows/ci.yml T=$(mktemp -d) trap 'rm -rf "$T"' EXIT export T mkdir "$T/bin" awk '/^ [a-z]/ { job = ($1 == "automerge:"); run = 0 } run && NF && !/^ / { run = 0 } run { print substr($0, 11) } job && /^ run: [|]$/ { run = 1 }' .github/workflows/ci.yml > "$T/step.sh" test -s "$T/step.sh" cat > "$T/bin/gh" <<'GH' #!/bin/sh case "$1 $2" in 'pr view') while [ $# -gt 1 ] && [ "$1" != --jq ]; do shift; done jq -r "$2" "$T/pr.json" ;; 'api -X') echo "$*" >> "$T/merges" [ "$(wc -l < "$T/merges")" -gt "$REFUSALS" ] && exit 0 [ -z "$THEN" ] || echo "$THEN" > "$T/pr.json" echo 'gh: Stand-in refusal (HTTP 405)' >&2 exit 1 ;; *) echo "unexpected: gh $*" >&2; exit 1 ;; esac GH printf '#!/bin/sh\n' > "$T/bin/sleep" chmod +x "$T/bin/gh" "$T/bin/sleep" # try <the PR now> <refusals> <the PR after a refusal> <exit wanted> <merge calls wanted> try() { echo "$1" > "$T/pr.json" : > "$T/merges" code=0 REFUSALS=$2 THEN=$3 REPO=o/r PR=7 HEAD=judged PATH="$T/bin:$PATH" \ bash -e "$T/step.sh" > "$T/log" 2>&1 || code=1 cat "$T/log" test "$code" -eq "$4" test "$(wc -l < "$T/merges")" -eq "$5" } OPEN='{"state":"OPEN","headRefOid":"judged"}' CLOSED='{"state":"CLOSED","headRefOid":"judged"}' PUSHED='{"state":"OPEN","headRefOid":"newer"}' # R3: one refusal, then a merge, each asked for by rebase at the judged commit. try "$OPEN" 1 '' 0 2 test "$(grep -cxF 'api -X PUT repos/o/r/pulls/7/merge -f merge_method=rebase -f sha=judged' "$T/merges")" -eq 2 # R4: five refusals turn the job red, GitHub's message in the log. try "$OPEN" 9 '' 1 5 grep -qF 'Stand-in refusal' "$T/log" # R5: closed or pushed to, before the first try or between two. try "$CLOSED" 0 '' 0 0 grep -qF 'CLOSED' "$T/log" try "$PUSHED" 0 '' 0 0 grep -qF 'newer' "$T/log" try "$OPEN" 9 "$PUSHED" 0 1 try "$OPEN" 9 "$CLOSED" 0 1` isn't read-only: `$` outside single quotes

## Attempt 2

Verdict: PASS
Build: 9e88747793338111

- one-build: exit 0, passed, 0.0s
    (no output)
- automerge-scope: exit 0, passed, 0.0s
    (no output)
- automerge-script: exit 0, passed, 0.9s
    gh: Stand-in refusal (HTTP 405)
    #7 merged by rebase at judged.
    gh: Stand-in refusal (HTTP 405)
    gh: Stand-in refusal (HTTP 405)
    gh: Stand-in refusal (HTTP 405)
    gh: Stand-in refusal (HTTP 405)
    gh: Stand-in refusal (HTTP 405)
    ::error::GitHub refused to merge #7 five times; its reason is above.
    #7 is now CLOSED judged, not OPEN judged: nothing to land.
    #7 is now OPEN newer, not OPEN judged: nothing to land.
    gh: Stand-in refusal (HTTP 405)
    #7 is now OPEN newer, not OPEN judged: nothing to land.
    gh: Stand-in refusal (HTTP 405)
    #7 is now CLOSED judged, not OPEN judged: nothing to land.
- automerge-limits: exit 0, passed, 0.0s
    (no output)
- pr-checks: exit 0, passed, 0.0s
    (no output)
- docs: exit 0, passed, 0.0s
    (no output)
