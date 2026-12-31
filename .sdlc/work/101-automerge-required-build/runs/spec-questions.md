
**For you to decide**

1. **May two updates land without having been tested together?** The draft says yes.
   - **Yes:** nothing stalls and no token is stored. Netlify still refuses to publish a combination
     that doesn't build, but one that breaks only lint, `check:urls` or `check:dist` would go live.
   - **No:** the way to try is a merge queue, with a second build per merge. First someone must
     confirm that it works for updates queued by CI's own token.
2. **Is it all right that the `automerge` job merges directly instead of turning on auto-merge?**
   The intent says it should only turn on auto-merge. The job runs after `build`, when GitHub
   refuses auto-merge. Merging directly also ties the merge to the tested commit and needs fewer
   permissions. Your own pull requests still use auto-merge.
3. **Is it acceptable that an admin can still override a red `build` on a pull request?** GitHub has
   no bypass for pushes alone, so keeping your direct pushes keeps this too.

**Resolved**

- **Would a merge queue settle the up-to-date question?** Probably, and this repo should qualify. It
  isn't used, because it is unconfirmed whether it works with CI's token.
- **Which `build` does the required check read?** With two of the same name it is ambiguous, so the
  branch-push run goes. Branches with no pull request then get no CI.
- **Should `pr_checks` name `build`?** Yes. A factory landing then treats `build` as its gate in
  place of the local lint, which `build` runs anyway. Factory landings refuse until the ruleset is
  on.

**Still unknown**

- **What is holding #98?** I couldn't read GitHub from here. Verification step 6 has the command to
  find out and what to do for each answer.

**Nits**

- **Taken:** 2026-12-28-1 (R4) and 2026-12-28-2 (R5). Both cost S, and both are about the code this
  change replaces.
- **Left:** none.

**Design notes**

- **Your decisions are all kept:** pull requests plus direct admin landing, `build` required,
  auto-merge on, squash and merge commits off, and small config edits straight to `master`.
- **The supervisor's proposals are all taken:** the job lands before the settings, the commands to
  set, check and undo them are written out, both nits are in, and Netlify's checks aren't required.
- The notes and the intent don't disagree, and the notes name no image or file.

**Not tested:** GitHub's own behaviour is from general knowledge. The one to watch is your first
`/sdlc:close` after the switch: it should wait for `build` even though your account may bypass the
rule.
