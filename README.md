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
npm run test:smoke         # 4 tests, ~2 min on first run, ~10s cached
npm test                   # full suite, ~45 tests
npm run report             # open HTML report
```

First-run latency is ~30 seconds per AI step (cache miss). Subsequent runs
replay cached Playwright actions in milliseconds. That's the whole point of
Passmark: AI once, native speed forever.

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

## What I learned (TL;DR — full writeup on [Hashnode](#))

1. **Semantic assertions catch what selectors can't.** The highest-severity
   bug — no crisis resources listed on any public page despite promising to
   "signpost" — would pass any `toContain("signpost")` check. Passmark's
   multi-model consensus flagged it because it checks meaning, not markup.
2. **48 tests, 34.5 minutes uncached.** First full run with no Redis cache.
   Each AI step takes ~30s. With Redis enabled, re-runs replay cached
   Playwright actions in milliseconds. CI viability depends on caching.
3. **Three real bugs found** across crisis signposting (missing Samaritans /
   NHS 111 / 999 contacts), form validation (invalid postcodes accepted
   silently), and docs drift (footer says Supabase, codebase uses Firebase).
   See [BUGS.md](./BUGS.md).

## Limitations / honest disclosures

- **Voice flows aren't browser-testable** with real microphone input. We
  test the UI state machine around voice (idle → listening → processing),
  not actual audio. This is documented in `tests/crisis-safety.spec.ts`.
- **Auth-gated suites need Firebase test creds.** Marketing + form +
  compliance tests all run unauthenticated; deeper product flows require
  a dedicated test account, which is set via `SORCA_TEST_EMAIL` /
  `SORCA_TEST_PASSWORD` env vars (see `.env.example`).
- **OpenRouter free-tier credits are finite.** Run with `REDIS_URL` set to
  enable caching after the first pass — re-runs are then ~free.

## License

MIT. Fork it. Adapt it for your AI app. The pattern works against any
production URL that doesn't bot-block.

## Credits

- [Passmark](https://passmark.dev) — open-source AI testing library by [Bug0](https://bug0.com)
- [Sorca](https://sorca.life) — the app under test
- [Hashnode](https://hashnode.com) — hackathon platform & host

---

*Built for `#BreakingAppsHackathon` — read the full writeup on [Hashnode](#) (link added on publish).*
