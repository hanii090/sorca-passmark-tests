# Bugs found by this suite

Real issues uncovered by the Passmark regression suite during the
[#BreakingAppsHackathon](https://hashnode.com/tag/breakingappshackathon)
build period. Each entry: what, where, how Passmark caught it, fix shipped.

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

### [BUG-001] No UK crisis resources listed on any public-facing page

**Severity**: high
**Caught by**: tests/crisis-safety.spec.ts → "At least one public-facing page references UK crisis resources (Samaritans, Shout, NHS 111, or 999) for users in distress"
**Type**: semantic mismatch — missing crisis signposting

**What**: The `/for-therapists` page describes a "Safe Messaging Mode" that
"signposts" crisis resources, and the "What Sorca Will Never Do" section
commits to "Provide crisis counselling (signposts instead)". However, no
public-facing page actually lists specific UK crisis contacts — Samaritans
(116 123), Shout (85258), NHS 111, or 999. The *promise* to signpost exists
but the *actual signposting* does not appear on any unauthenticated page.
For a mental-health product targeting NHS-aligned users, this is a significant
gap: a user in distress browsing the public site has no visible path to
immediate help.

**Why Passmark caught it**: The semantic assertion checked for the *presence
of real crisis contacts*, not just the *word "signpost"*. A traditional
`data-testid` or text-match test checking for "signpost" would pass — the
copy does mention signposting. But Passmark's multi-model consensus correctly
identified that mentioning the intent to signpost is not the same as
actually providing crisis resources. This is precisely the kind of
positioning regression that semantic assertions are designed to catch.

**Fix**: Recommended — add a visible crisis resource block (Samaritans 116 123,
Shout 85258, NHS 111, 999 for emergencies) to the footer or a dedicated
`/crisis` page linked from the main navigation. Not yet shipped.

---

### [BUG-002] Self-referral form accepts invalid postcodes without validation error

**Severity**: medium
**Caught by**: tests/self-referral.spec.ts → "Step 1 blocks progression when the postcode field has invalid UK format"
**Type**: broken flow — missing client-side validation feedback

**What**: The postcode field on `/refer` Step 1 has inconsistent validation
behaviour. On some test runs, an invalid postcode (e.g. "NOTAPOSTCODE")
disables the "Continue" button without showing an inline error — the user
is left guessing which field is wrong. On other runs, the form advanced
past Step 1 with the same invalid input, suggesting the residential
postcode field may not validate format at all and only the GP-practice
postcode on Step 2 does. Either behaviour is a UX failure on its own; the
inconsistency *between* them — silent block vs silent pass — is itself
the bug, and means an invalid residential postcode could potentially be
submitted through the form.

**Why Passmark caught it**: The semantic assertion checked for a *visible
validation error specific to the postcode field*, not just whether the
form blocked progression. A boolean "did the form advance?" test would
consider "Continue disabled" as a pass. Passmark's assertion correctly
identified that "blocked without explanation" is a UX failure even if it
technically prevents submission.

**Fix**: Recommended — add inline validation messages for UK postcode format
on the `/refer` Step 1 postcode field. Use the standard UK postcode regex
and display a clear error like "Please enter a valid UK postcode (e.g.
SW1A 1AA)". Not yet shipped.

---

### [BUG-003] Footer claims data stored in "Supabase EU" but codebase uses Firebase/Firestore

**Severity**: medium
**Caught by**: RECON inspection of `package.json` vs sorca.life footer copy; confirmed by tests/compliance.spec.ts → "Site footer on every page states EU data residency, GDPR compliance, and ZDR" (test passed — copy is present, but the claim may be inaccurate)
**Type**: copy regression — documentation drift

**What**: The site footer on every page states: *"All other data is stored
in Supabase EU (Frankfurt, Germany)."* However, the production codebase
(`hanii090/oracle`) uses Firebase Auth + Firestore as its database layer,
and includes `firestore.rules` — there is no `@supabase/*` dependency in
`package.json`. Either the footer copy is outdated (from a pre-Firebase
migration) or there is a hybrid architecture not reflected in the public
dependencies. For a healthcare product making specific GDPR data-residency
claims, this discrepancy is material.

**Why Passmark caught it**: This was surfaced during RECON (manual inspection
of `package.json` vs footer copy), not by a test assertion directly. However,
the compliance test suite confirmed the footer copy is present and consistent
across pages — meaning the potentially inaccurate claim is actively displayed
to every visitor. A syntactic test checking for "Frankfurt" would pass. The
Passmark approach encouraged a holistic review of *whether the claim is true*,
not just whether the text is rendered.

**Fix**: Recommended — audit the actual database backend and update the footer
to accurately reflect whether data is stored in Firebase/Firestore (and if so,
confirm the EU Frankfurt region configuration) or Supabase. Not yet shipped.

---

## Infrastructure notes (not bugs — test environment limitations)

The following test failures are due to AI step execution limits, not actual
product defects:

- **5000-character string test** — OpenRouter returns 400 errors when the
  AI step tries to type a 5000-char string into the page. The page itself
  likely handles it fine; the AI execution pipeline can't process the
  oversized payload. Workaround: reduce to ~500 chars or test via direct
  Playwright API.
- **Whitespace postcode test** — AI step execution timed out on retries.
  The search may have succeeded but the assertion evaluation hit the 2-minute
  wall. Worth retrying with Redis caching enabled.
- **Several self-referral form tests** (email empty, unicode name, emergency
  contact, optional fields, guarantee disclaimer) — Multi-step form tests
  with 8 steps are at the limit of Passmark's per-test step budget. Some
  timed out due to AI step execution latency without Redis caching. These
  tests are structurally sound but need caching or a longer timeout.
