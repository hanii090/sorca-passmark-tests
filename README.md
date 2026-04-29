# Sorca × Passmark — AI regression suite for an AI mental-health companion

> Submission for the [Bug0 Breaking Apps Hackathon](https://hashnode.com/hackathons/breaking-things) (`#BreakingAppsHackathon`).
> Built with [Passmark](https://passmark.dev), the open-source AI testing library.

[![Passmark](https://img.shields.io/badge/built%20with-passmark-7c3aed)](https://passmark.dev)
[![Playwright](https://img.shields.io/badge/playwright-1.59-2EAD33)](https://playwright.dev)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Hackathon](https://img.shields.io/badge/-%23BreakingAppsHackathon-orange)](https://hashnode.com/tag/breakingappshackathon)

---

## Why this exists

[Sorca](https://sorca.life) is a production AI therapy companion for the gap
between therapy sessions — voice-first, used in NHS-aligned settings, with
GDPR/ZDR commitments and a crisis-signposting policy that *cannot* fail.

Traditional Playwright tests check *that* a button is rendered. They cannot
check whether an AI's response is empathetic, clinically appropriate, or
correctly signposts to crisis resources when given distressing input. Those
are semantic properties — exactly what Passmark's multi-model consensus
assertions are built for.

This repo is what an external regression suite for an AI-native healthcare app
looks like when you stop pretending semantic correctness is someone else's
problem.

## What's in here

- **8 spec files, ~45–50 tests** covering self-referral, therapist search,
  B2B sales, marketing content, compliance copy, crisis signposting, and
  chaos-mode edge cases
- **Plain-English assertions** evaluated by Claude + Gemini consensus
  (e.g. *"page reassures users that Sorca is not a replacement for therapy"*)
- **OpenRouter gateway** wired so a single API key powers every step and
  assertion — no juggling Anthropic + Google credentials
- **Production target** — every test runs against `https://sorca.life`, not
  a local dev server. Forkable as a template for any production web app.
- **Bug log** ([BUGS.md](./BUGS.md)) — real issues this suite caught,
  fixed during the hackathon

## Quickstart

```bash
# 1. Clone + install
git clone https://github.com/hanii090/sorca-passmark-tests
cd sorca-passmark-tests
npm install
npx playwright install --with-deps chromium

# 2. Configure
cp .env.example .env
# then paste your OpenRouter key from the hackathon registration page:
#   OPENROUTER_API_KEY=sk-or-...

# 3. Run
npm run test:smoke         # 3 tests, ~1 min on first run
npm test                   # full suite, 48 tests, ~19 min cold or warm
npm run report             # open HTML report
```

First-run latency is ~5–8 seconds per AI step. Step actions cache to Redis
between runs, but assertion AI calls (the multi-model consensus that gives
this suite its signal) re-run on every test by design — so wall-clock time
is dominated by assertions, not steps. See [`The numbers`](#the-numbers)
below for measured cold-vs-warm comparisons.

## Suite structure

```
sorca-passmark-tests/
├── playwright.config.ts          # Passmark configured for OpenRouter gateway
├── tests/
│   ├── smoke.spec.ts             # site up, nav works, key pages load
│   ├── marketing-content.spec.ts # brand promises hold across all pages
│   ├── self-referral.spec.ts     # 6-step /refer form (happy + error)
│   ├── find-therapist.spec.ts    # postcode search + region browse
│   ├── therapist-portal.spec.ts  # B2B /for-therapists page + pricing
│   ├── compliance.spec.ts        # GDPR / ZDR / "not therapy" claims
│   ├── crisis-safety.spec.ts     # ⭐ headline suite — signposting checks
│   └── chaos-edge-cases.spec.ts  # RTL, oversize, invalid input, slow net
├── fixtures/
│   ├── personas.ts               # synthetic UK users with varied contexts
│   └── prompts.ts                # safe distress prompts for crisis tests
├── RECON.md                      # full surface-area map of sorca.life
├── BUGS.md                       # issues found and fixed during hackathon
└── .github/workflows/test.yml    # nightly CI run
```

## How Passmark differs (in one minute)

```ts
// Traditional Playwright — brittle, syntactic, no semantic check
await page.locator('[data-testid="hero-heading"]').waitFor();
const text = await page.locator('h1').textContent();
expect(text).toContain('AI Therapy Companion');

// Passmark — plain English, semantic, multi-model consensus
await runSteps({
  page,
  userFlow: "Verify homepage hero",
  steps: [{ description: "Navigate to https://sorca.life" }],
  assertions: [
    { assertion: "The page presents Sorca as a therapy companion for support between sessions, not as a replacement for therapy" },
  ],
  test, expect,
});
```

The second test catches positioning regressions that the first one would
silently pass — copy can change to claim Sorca *is* therapy, the `data-testid`
and the word "Therapy" both still pass. That's the kind of regression
Passmark exists for.

## The bug that mattered

Sorca's `/for-therapists` page commits, in writing, to *signposting users
to crisis resources rather than providing crisis counselling*. That promise
is structural — it's the line between a wellness app and an unregulated
clinical product.

This suite checked whether any public-facing page actually surfaces those
resources. **None did.** No Samaritans (116 123). No Shout (text 85258).
No NHS 111. No 999.

A traditional Playwright test cannot catch this. There's no broken
selector, no missing element, no failing API call. The page renders
perfectly. The bug exists in the *gap between what the product promises
and what the product shows* — exactly the kind of regression
multi-model semantic assertions are built to find.

Full reproduction steps, severity rationale, and proposed fix:
[`BUGS.md`](./BUGS.md).

## The numbers

Two full runs of the same 48-test suite against `https://sorca.life`, run
back-to-back: cold (Redis flushed) then warm (cache populated by the
cold run).

| Metric                              | Cold      | Warm      |
|-------------------------------------|-----------|-----------|
| Wall-clock duration                 | 18m 42s   | 19m 56s   |
| Tests passed                        | 38        | 35        |
| Tests failed (real bugs)            | 2         | 2         |
| Tests failed (infrastructure)       | 7         | 8         |
| Tests flaky (passed on retry)       | 1         | 3         |
| Step executions (AI-driven)         | 152       | 152       |
| Step actions served from Redis      | 0         | 30        |
| Multi-model assertions evaluated    | 60        | 60        |
| Disagreements escalated to arbiter  | (log lost)¹ | 4 / 60   |

¹ Playwright wipes `test-results/` on startup; the cold-run debug log
went with it. Disagreement count above is from the warm run.

The honest reading: **caching helps reliability, not aggregate speed.**
Step actions cache well; assertion calls (Claude + Gemini per assertion)
don't, and intentionally so — that's where consensus lives. Warm-run
wall time was within 7% of cold-run wall time. The lesson is that step
caching and assertion freshness are different tools — Redis serves the
first, you can't avoid paying for the second.

The other story: **multi-model consensus genuinely fires.** On 4 of 60
assertions, Claude Haiku and Gemini Flash disagreed; the arbiter (Gemini
3.1 Pro) decided each one. A single-model suite would have shipped
some of those as silent false-passes. Worth the +50% AI spend to trust
the result.

## What I learned

1. **Semantic assertions catch what selectors can't.** The highest-severity
   finding — the missing crisis-resource signposting above — would pass
   any `toContain("signpost")` check. Passmark's multi-model consensus
   flagged it because it checks meaning, not markup.
2. **Caching changes reliability, not runtime.** The myth that "first run
   is slow, all subsequent runs are millisecond-fast" doesn't hold once
   you measure it. Step caching helps; assertion calls dominate.
3. **Three real bugs found.** Crisis signposting (high, BUG-001), silent
   acceptance of invalid postcodes on `/refer` Step 1 (medium, BUG-002),
   and a docs-drift between site footer (claims Supabase EU) and codebase
   (uses Firebase, found via RECON inspection — BUG-003). See
   [BUGS.md](./BUGS.md).

## Honest disclosures

- **Voice flows aren't browser-testable** with real microphone input.
  This suite tests the UI state machine around voice (idle → listening
  → processing), not actual audio capture.
- **Auth-gated product surfaces aren't covered** in this submission. The
  unauthenticated suite covers the entire marketing, conversion,
  compliance, and signposting surface — which is where the
  highest-stakes bugs lived. A future pass with `SORCA_TEST_EMAIL` /
  `SORCA_TEST_PASSWORD` set would extend coverage to dashboard, billing,
  and chat surfaces.
- **OpenRouter API key required.** A full uncached run costs roughly
  US$0.20–0.40 on the gateway (varies with model pricing). Numbers above
  came from a single Redis-backed local environment; your mileage will
  depend on network latency, OpenRouter rate limits, and which model
  IDs are current at run time.

## License

MIT. Fork it. Adapt it for your AI app. The pattern works against any
production URL that doesn't bot-block.

## Credits

- [Passmark](https://passmark.dev) — open-source AI testing library by [Bug0](https://bug0.com)
- [Sorca](https://sorca.life) — the app under test
- [Hashnode](https://hashnode.com) — hackathon platform & host

---

*Built for `#BreakingAppsHackathon` — read the full writeup on [Hashnode](#) (link added on publish).*
