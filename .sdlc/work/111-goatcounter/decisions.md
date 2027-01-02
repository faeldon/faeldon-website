# Decisions

- [x] D1 (builder round 1, default): Check R4 by upstream's blob id instead of by download and `cmp`? Going ahead with the blob id unless told otherwise. → settled by the approver: R4 asks for a byte-identical file, and the blob id proves that. Round 1's behaviour reviewer also ran the spec's own method, downloading upstream at `c031008` and comparing with `cmp`. The files were identical, and `git hash-object` gave the id written in `checks.md`.
  - OPTION: blob id — runs offline and unattended, and still proves every byte matches; it relies on the id written in `checks.md`, which anyone can look up on GitHub
  - OPTION: download and `cmp` — follows the spec's wording and fetches upstream each time; needs the network, and a person has to run it
  - WHY: R4's requirement, a byte-identical file, is still fully proved, and the factory can run the check before the landing
  - REASON: spec
  - SHOWN AT LANDING
