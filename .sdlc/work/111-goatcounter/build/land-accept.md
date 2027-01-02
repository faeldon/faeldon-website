ACCEPT: PASS

## Attempt 1

Held: Still fails: `d=$(mktemp -d) trap 'rm -rf "$d"' EXIT cp -R dist scripts netlify.toml "$d/" cd "$d" node scripts/check-dist.mjs > as-built.log cp dist/index.html index.html fails() { awk -v tag="$2" '{ sub("</body>", tag "</body>"); print }' index.html > dist/index.html ! cmp -s index.html dist/index.html || return 1 ! node scripts/check-dist.mjs > out.log || return 1 grep -qF "FAIL $1" out.log } fails 'redesign no page without an outline' '<script>console.log(1)</script>' fails 'redesign no page without an outline' '<script src="/other.js"></script>' fails 'R11 ' '<script async src="https://www.googletagmanager.com/gtag/js"></script>' fails 'R11 ' '<script src="https://consent-manager.metomic.io/embed.js"></script>'` isn't read-only: `$` outside single quotes
Build: fb0d96712cc462e9
By: precheck

- held: Still fails: `d=$(mktemp -d) trap 'rm -rf "$d"' EXIT cp -R dist scripts netlify.toml "$d/" cd "$d" node scripts/check-dist.mjs > as-built.log cp dist/index.html index.html fails() { awk -v tag="$2" '{ sub("</body>", tag "</body>"); print }' index.html > dist/index.html ! cmp -s index.html dist/index.html || return 1 ! node scripts/check-dist.mjs > out.log || return 1 grep -qF "FAIL $1" out.log } fails 'redesign no page without an outline' '<script>console.log(1)</script>' fails 'redesign no page without an outline' '<script src="/other.js"></script>' fails 'R11 ' '<script async src="https://www.googletagmanager.com/gtag/js"></script>' fails 'R11 ' '<script src="https://consent-manager.metomic.io/embed.js"></script>'` isn't read-only: `$` outside single quotes

## Attempt 2

Verdict: PASS
Build: fb0d96712cc462e9

- Vendored copy: exit 0, passed, 0.0s
    (no output)
- Footer: exit 0, passed, 0.0s
    (no output)
- Still fails: exit 0, passed, 0.4s
    (no output)
- Nothing depends on it: exit 0, passed, 0.0s
    (no output)
- Untouched paths: exit 0, passed, 0.0s
    (no output)
- Docs: exit 0, passed, 0.1s
    (no output)
