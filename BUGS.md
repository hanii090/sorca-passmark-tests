# Bugs found by this suite

Real issues uncovered by the Passmark regression suite during the
[#BreakingAppsHackathon](https://hashnode.com/tag/breakingappshackathon)
build period. Each entry: what, where, how Passmark caught it, fix shipped.

> 🚧 **In progress.** Entries are added as the suite is built out (Phase 2+).
> Final list lands by 2026-05-08.

---

## Format

```
### [BUG-NNN] Short title
**Severity**: critical | high | medium | low
**Caught by**: tests/<file>.spec.ts → "<test name>"
**Type**: copy regression | broken flow | semantic mismatch | accessibility | …

**What**: One paragraph describing the bug.

**Why Passmark caught it**: What semantic property the consensus
assertion checked that a syntactic Playwright test would have missed.

**Fix**: Commit hash or PR link in the Sorca repo.
```

---

## Bugs

*(none yet — entries will be added as test specs are built)*
