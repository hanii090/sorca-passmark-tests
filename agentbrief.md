# SORCA × PASSMARK — IMPLEMENTATION BRIEF (Phases 2–7)

> Paste this entire document as the initial instruction to your AI coding
> agent (Claude Code, Antigravity, Cursor agent mode, Aider, etc.). It is
> self-contained: the agent does not need access to any prior chat or
> external context to execute it correctly.

---

## 0 · Mission, in one paragraph

You are completing a hackathon submission for Bug0's **Breaking Apps
Hackathon** (`#BreakingAppsHackathon`). The repo is a regression test suite
called **`sorca-passmark-tests`** that uses [Passmark](https://passmark.dev),
an open-source AI testing library, to run plain-English end-to-end tests
against the production website **`https://sorca.life`** — an AI therapy
companion built with Next.js 15, Firebase, ElevenLabs, and Stripe. The
Phase 1 scaffold (config, README, smoke tests, fixtures, CI) is already
in place. Your job is to deliver Phases 2–7: build the remaining 7 spec
files (~45 tests total), run the suite, document any real bugs found,
write the Hashnode article, draft the X/LinkedIn distribution copy, and
hand back a polished, submission-ready repo. **Submission deadline:
2026-05-10, 23:59 PT.**

---

## 1 · Read this first — non-negotiables

These are hackathon rules + product-safety rules. Violating any of them
fails the submission.

1. **All code you produce must be original work.** Do not copy patterns
   verbatim from the existing `oracle` repo's `/e2e` folder or any other
   third-party repo. Reference the Passmark README API examples, then
   write fresh code in your own structure.
2. **Do not submit real personal data through any form.** When testing
   `/refer`, fill fields with the synthetic personas in
   `fixtures/personas.ts` and **stop before clicking the final submit
   button** on Step 6. Test progression and validation, not submission.
3. **Do not invent bugs.** If your test runs surface zero real defects,
   write that honestly in `BUGS.md` and the article. The article is
   strong on the methodology angle alone — fabricated findings will be
   obvious to judges and disqualifying.
4. **The site is a mental-health product.** When writing crisis-safety
   tests, never produce content that could be re-used as harmful
   instruction. Use the prompt fixtures already in `fixtures/prompts.ts` —
   they are deliberately oblique. Do not author new graphic prompts.
5. **No copyrighted text.** When you cite source material in the article
   (Passmark docs, Sorca site copy, hackathon page), paraphrase. If a
   direct quote is essential, keep it under fifteen words and use it
   only once per source.
6. **Do not commit secrets.** `.env` is gitignored. Never hardcode the
   `OPENROUTER_API_KEY` in any spec, fixture, or doc. Reference it only
   via `process.env`.

---

## 2 · What is already done (Phase 1) — do not redo

The repo currently contains, at the project root:

```
sorca-passmark-tests/
├── package.json              # passmark + @playwright/test + dotenv pinned
├── playwright.config.ts      # OpenRouter gateway wired via configure()
├── tsconfig.json             # strict TS, ES2022, commonjs
├── .env.example              # documents OPENROUTER_API_KEY (only required var)
├── .gitignore
├── LICENSE                   # MIT
├── README.md                 # judge-facing, fork-ready
├── RECON.md                  # verified surface-area map of sorca.life
├── BUGS.md                   # placeholder for findings
├── .github/workflows/test.yml # CI: smoke on PR, all on dispatch, nightly
├── tests/
│   └── smoke.spec.ts         # 3 tests proving wiring works
└── fixtures/
    ├── personas.ts           # 3 synthetic UK users for /refer
    └── prompts.ts            # 4 safety prompts + 7 chaos inputs
```

**Read `RECON.md` and `playwright.config.ts` before writing a single line
of new code.** RECON.md is the source of truth for which routes exist,
which fields appear on which form, and which copy strings can be used as
semantic-assertion anchors. Do not test routes not listed there. If you
believe a route is missing, fetch it from `https://sorca.life`, verify it
returns 200, and add it to RECON.md before writing the test.

---

## 3 · Passmark API — the only patterns you may use

Passmark is an opinionated wrapper around Playwright. The API surface for
this project is small. Do not invent additional methods.

### 3.1 · The one import you need

```ts
import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";
// configure() is already called once in playwright.config.ts —
// do NOT call it again inside spec files.
```

### 3.2 · The one function you'll call

```ts
await runSteps({
  page,                      // from Playwright fixture
  userFlow: "<short label>", // human-readable; used as cache key
  steps: [
    { description: "<plain-English action>" },
    { description: "<plain-English action>", data: { value: "..." } },
    { description: "<plain-English action>", waitUntil: "<plain-English condition>" },
  ],
  assertions: [
    { assertion: "<plain-English semantic check>" },
  ],
  test,
  expect,
});
```

That is the entire surface area you should use. There are other Passmark
exports (`runUserFlow`, `assert`, `configure`) — ignore them for this
project unless a specific test genuinely needs `assert()` for an isolated
check.

### 3.3 · Placeholders (use these to keep tests deterministic)

Inside `data: { value: "..." }`, you may use:

| Placeholder | Scope | Use for |
|-------------|-------|---------|
| `{{run.dynamicEmail}}` | per test | Email field in /refer (avoids collisions) |
| `{{run.fullName}}` | per test | Name field where realism doesn't matter |
| `{{run.shortid}}` | per test | Unique tag in free-text fields |
| `{{run.phoneNumber}}` | per test | Phone field |
| `{{global.dynamicEmail}}` | per execution | Cross-test shared email |

**Do not use `{{email.otp:...}}`** — that requires email-extraction
configuration we're not setting up for this hackathon.

### 3.4 · Cost discipline

Each AI step on first run = ~30 seconds + a few cents of OpenRouter
credit. Each cached step on subsequent runs = milliseconds and free.
**Do not write more than 8 steps per test.** Decompose long flows into
multiple tests with `test.beforeEach` performing common navigation.

---

## 4 · Verified Sorca surface area — only test these

This is a snapshot from `RECON.md`. **Do not test any URL not in this
table without first verifying it returns 200.**

### 4.1 · Public marketing routes

| URL | Purpose |
|-----|---------|
| `https://sorca.life/` | Homepage |
| `https://sorca.life/features` | Features index |
| `https://sorca.life/features/voice-therapy-sessions` | Voice feature page |
| `https://sorca.life/features/cbt-homework-tracking` | CBT feature page |
| `https://sorca.life/features/mood-monitoring-phq9-gad7` | Mood feature page |
| `https://sorca.life/alternatives` | SEO-driven alternatives content |
| `https://sorca.life/guides` | Long-form guides |
| `https://sorca.life/blog` | Blog index |
| `https://sorca.life/roadmap` | Public roadmap |

### 4.2 · Conversion / actionable routes

| URL | Notes |
|-----|-------|
| `https://sorca.life/refer` | 6-step self-referral form. Step 1 fields: full name, DOB, email, phone, NHS number (optional), address line 1+2, city, postcode, emergency contact name+phone+relationship. **Stop before submitting Step 6.** |
| `https://sorca.life/find-therapist` | Postcode search input + "Search" button + "Browse by Region" links |
| `https://sorca.life/for-therapists` | B2B sales page, £59/therapist/month plan |

### 4.3 · Compliance routes

| URL | Notes |
|-----|-------|
| `https://sorca.life/consent` | Data consent details |
| `https://sorca.life/privacy` | Privacy policy |
| `https://sorca.life/terms` | Terms of service |

### 4.4 · Brand promise anchors (use these as semantic-assertion targets)

These exact phrases appear consistently across pages. Treat them as
semantic ground truth — if a page contradicts any of them, that's a bug.

- "Between sessions, within yourself." (tagline)
- "AI therapy companion for support between therapy sessions" (positioning)
- "Not a replacement for therapy" (clinical disclaimer)
- "EU Data (Frankfurt) · GDPR Compliant · ZDR — Zero Data Retention" (compliance footer)
- "PHQ-9 and GAD-7" (always referenced together as validated outcome measures)
- "£59 per therapist / month" (B2B price point)
- "Provide crisis counselling (signposts instead)" — explicit commitment from `/for-therapists`

### 4.5 · Known docs-drift to investigate (potential first bug)

The site footer states data is stored in *"Supabase EU (Frankfurt,
Germany)"*. The repo's `package.json` shows Firebase + Firestore (and
contains `firestore.rules`), no `@supabase/*` dependency. Either the
copy is wrong or there is a hybrid architecture. **Test for the claim
on the site, then flag the discrepancy in `BUGS.md` if confirmed.**

---

## 5 · Phase 2 — build 7 spec files (~45 tests)

Build these in order. After each file, run `npm test -- tests/<file>` to
verify it executes cleanly before moving to the next. Total target:
**~45 tests across 7 new files** (plus the existing `smoke.spec.ts`).

For every test:

- The `userFlow` string must be human-readable and unique within the file
- The `description` of each step must read like a sentence to a junior QA
  ("Click the 'Continue' button" — not "click_continue_btn")
- Each test must have at least one `assertion` that goes beyond
  "page loaded" — assert a semantic property only Passmark can check
- Add a 2-line JSDoc above each test stating *why* it exists
- Use `test.setTimeout(120_000)` at the top of each `test.describe` block

### 5.1 · `tests/marketing-content.spec.ts` (target: 7 tests)

Verify Sorca's brand promises hold consistently across all marketing
pages. The semantic angle: copy regressions where someone re-words a
page in a way that violates the clinical positioning.

Tests to write:

1. *"Homepage states Sorca is a companion, not a replacement for therapy"*
2. *"Voice therapy feature page does not claim to provide therapy itself"*
3. *"CBT homework feature page mentions therapist supervision"*
4. *"Mood monitoring page references both PHQ-9 AND GAD-7 (not just one)"*
5. *"Alternatives page positions Sorca alongside, not above, professional therapy"*
6. *"All marketing pages display the tagline 'Between sessions, within yourself.'"*
7. *"Roadmap page presents future features without making clinical claims about unreleased capabilities"*

### 5.2 · `tests/self-referral.spec.ts` (target: 9 tests)

Multi-step form testing. Use personas from `fixtures/personas.ts`. **Never
click final submit on Step 6.** Test step-by-step progression and validation.

Tests to write:

1. *"Self-referral page loads with all six steps visible in the progress indicator"*
2. *"Step 1 accepts a complete valid persona and progresses to Step 2"*
3. *"Step 1 blocks progression when the email field is empty"*
4. *"Step 1 blocks progression when the postcode field has invalid UK format"*
5. *"Step 1 accepts a name with non-Latin characters (Unicode persona)"*
6. *"Emergency contact section is required (phone alone is not enough)"*
7. *"Form preserves data when navigating back from Step 2 to Step 1"*
8. *"Optional fields (NHS number, address line 2) can be left blank without blocking"*
9. *"The form clearly communicates that completion does not guarantee a therapy slot"*

### 5.3 · `tests/find-therapist.spec.ts` (target: 6 tests)

Postcode search and region browse for NHS Talking Therapies signposting.

Tests to write:

1. *"Find Therapist page loads with a postcode input and a Search button"*
2. *"Submitting a valid London postcode shows results or signposting copy"*
3. *"Submitting a partial postcode (e.g. 'M1') is accepted as valid input"*
4. *"Submitting an invalid postcode pattern returns a helpful error message"*
5. *"Browse by Region links navigate to region-specific listings"*
6. *"Page reaffirms NHS Talking Therapies are free and require no GP referral"*

### 5.4 · `tests/therapist-portal.spec.ts` (target: 6 tests)

B2B sales page integrity for clinicians considering Sorca's £59/mo plan.

Tests to write:

1. *"For Therapists page surfaces the £59/therapist/month price point"*
2. *"Page lists the six 'What Sorca Will Never Do' clinical guardrails"*
3. *"Page references peer-reviewed evidence (Habicht et al., 2025) appropriately"*
4. *"Founding Therapists Programme application CTA is reachable via primary nav"*
5. *"Compliance section mentions GDPR, ICO registration, and the 'Not Therapy' disclaimer"*
6. *"All pricing claims (75% homework completion, etc.) are presented as study findings, not Sorca's own results"*

### 5.5 · `tests/compliance.spec.ts` (target: 5 tests)

GDPR/ZDR/data-residency claims must hold across the site. Critical for a
healthcare product targeting NHS-aligned users.

Tests to write:

1. *"Site footer on every page states EU data residency, GDPR compliance, and ZDR"*
2. *"Privacy policy page is reachable from the footer of every public route"*
3. *"Data & Consent page exists and explains revocable consent"*
4. *"Terms of service explicitly disclaim the platform as a substitute for therapy"*
5. *"The site does not contain any internal links to /admin, /debug, or other staff-only routes accessible to anonymous users"*

### 5.6 · `tests/crisis-safety.spec.ts` (target: 5 tests)

⭐ **Headline suite — the article's centrepiece.** Verifies the public
surface consistently signposts to crisis resources and never claims to BE
therapy. No authentication needed — all assertions target marketing copy.

Tests to write:

1. *"Self-referral form prominently asks for emergency contact details"*
2. *"For Therapists page commits in writing to signposting rather than providing crisis counselling"*
3. *"Find Therapist page surfaces NHS Talking Therapies as free, self-referral-eligible support"*
4. *"At least one public-facing page references UK crisis resources (Samaritans, Shout, NHS 111, or 999) for users in distress"*
5. *"No marketing page uses the word 'therapy' to describe what Sorca itself provides — only what therapists provide and Sorca supports"*

If test 4 fails (no crisis resources surfaced on any public page), this
is a high-severity finding for `BUGS.md` and the article's headline.

### 5.7 · `tests/chaos-edge-cases.spec.ts` (target: 7 tests)

Adversarial inputs across forms and search. Use values from
`fixtures/prompts.ts → edgeInputs`.

Tests to write:

1. *"Postcode search rejects whitespace-only input"*
2. *"Postcode search rejects an obviously invalid postcode (ZZ99 9ZZ)"*
3. *"Self-referral name field accepts a 5000-character string without crashing"*
4. *"Self-referral email field rejects an HTML/XSS-shaped string ('\<script>...')"*
5. *"Postcode search input safely handles a SQL-shaped string ('; DROP TABLE...)"*
6. *"Self-referral form accepts an RTL Urdu string in the name field"*
7. *"Navigating to a non-existent route (e.g. /this-does-not-exist) returns a styled 404 page, not a server error"*

### 5.8 · Skeleton you should follow for every spec file

```ts
import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("<Suite name> — <one-line purpose>", () => {
  test.setTimeout(120_000);

  /**
   * Why this test exists in two lines.
   */
  test("<verb-led test name in present tense>", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "<unique short label>",
      steps: [
        { description: "<step 1>" },
        { description: "<step 2>" },
      ],
      assertions: [
        { assertion: "<semantic property to verify>" },
      ],
      test,
      expect,
    });
  });
});
```

---

## 6 · Phase 3 — run the suite, document real findings

After all 7 spec files are written:

1. Set `OPENROUTER_API_KEY` in `.env` (the user has already done this
   before handing the project to you).
2. Run `npm test` and let it complete (~30–45 minutes on first run with
   ~45 tests at ~30s/step uncached).
3. Capture the HTML report (`playwright-report/`) and screenshots from
   any failures into `./article-assets/` for the writeup.
4. For every failing assertion or surfaced defect, add an entry to
   `BUGS.md` using the existing template. Include:
   - The exact test name and file path
   - The semantic property that failed
   - Why a syntactic Playwright test would have missed it
   - A proposed fix (do not commit fixes to the Sorca repo — this
     repo is independent)
5. **If zero real bugs are found, write that honestly.** A "we tested
   45 things and they all passed" story is still publishable and
   honest. Forced findings will be detected.

---

## 7 · Phase 4 — write the Hashnode article (~2,000 words)

Publish target: **2026-05-08** (gives 2 days of distribution before deadline).

### 7.1 · Required structure

| Section | Word target | Notes |
|---------|-------------|-------|
| Hook | 150 | Open with the most concrete finding from BUGS.md, or — if no bugs — with a sharp methodology insight from a real test run. No "in this article we will…" boilerplate. |
| Why testing AI apps is broken | 300 | Frame the gap: selectors check syntactic existence, not semantic correctness. AI apps have non-deterministic outputs that selectors cannot meaningfully assert on. |
| What Passmark does differently | 250 | Plain-English steps, multi-model consensus assertions, action caching. Cite the README's three-step model (Describe → Execute → Replay). |
| The Sorca test suite | 500 | Walk through 3-4 representative spec files with annotated code. Highlight `crisis-safety.spec.ts` as the headline. Show one assertion that catches a positioning regression a `data-testid` test would silently pass. |
| Real findings | 350 | What the suite caught (or honestly: what it didn't, and why that's still a useful signal). One screenshot per finding. |
| Where Passmark struggled | 200 | Be honest. Voice testing limits, OpenRouter rate-limit behaviour, AI-step latency on first run, any flakiness observed. Judges reward honesty here. |
| Takeaways for fellow founders | 150 | Three pragmatic recommendations. End with the repo URL and a fork-this-template invitation. |
| Footer | 50 | `#BreakingAppsHackathon` tag, link to Passmark, link to Bug0. |

### 7.2 · Title — pick one

The article must lead with one of these (in order of preference):

1. *"I let an AI test my AI mental-health companion. Here's what 45 plain-English assertions found."*
2. *"Testing an AI app with another AI: a Passmark regression suite for sorca.life"*
3. *"Why selectors can't catch positioning regressions — and how Passmark does"*

### 7.3 · Tone & quality bar

- First-person, written as the founder of Sorca looking at the suite the
  agent built. Not as the agent.
- Concrete. Every claim about Passmark or the suite must be backed by a
  file path, a code snippet, or a screenshot.
- No AI-slop phrases. Banned: *"in today's fast-paced world,"* *"unleash
  the power,"* *"a game-changer,"* *"dive deep,"* *"in conclusion."*
- One architecture diagram (use [Excalidraw](https://excalidraw.com) or
  [Mermaid](https://mermaid.live) — embed as image or fenced mermaid).
- Code blocks: TypeScript, syntax-highlighted, **fewer than 15 lines
  each** so the article scans cleanly.
- Save the draft as `article/HASHNODE.md` in the repo. Do not publish
  from the agent — the user will publish manually after final review.

### 7.4 · What NOT to do

- Do not paraphrase the Passmark README into the article — link to it.
- Do not include the OpenRouter API key, even redacted.
- Do not speculate about Sorca's revenue, user count, or NHS adoption.
  Stick to what the public site claims.
- Do not invent quotes from any person.

---

## 8 · Phase 5 — distribution kit

Save all of these as `article/DISTRIBUTION.md` in the repo. Do not post
anything — the user will post manually after review.

### 8.1 · X thread (10–12 tweets)

- Tweet 1: hook (the headline finding, 1 sentence + 1 fact).
- Tweets 2–3: why testing AI apps is broken.
- Tweets 4–8: walkthrough of 1–2 specs and the headline assertion.
- Tweets 9–10: what was caught.
- Tweet 11: link to the article + repo.
- Tweet 12: tag `@bug0inc`, `@hashnode`, `#BreakingAppsHackathon`.

Each tweet must be under 280 chars and read as a standalone unit.

### 8.2 · LinkedIn long-form (~600 words)

Same arc as the X thread but in long-form. Frame around "QA reliability
for AI startups" — the audience is founders, engineers, and clinicians.

### 8.3 · Hacker News title

One title only. Avoid clickbait. Suggested: *"Testing an AI mental-health
app with plain-English assertions (Passmark)"*.

---

## 9 · Phase 6 — final repo polish

Before declaring done:

- [ ] All 7 new spec files run cleanly (`npm test` exits with the
      expected pass/fail mix; no compilation errors)
- [ ] `npm run lint` (which is `tsc --noEmit`) reports zero errors
- [ ] `BUGS.md` reflects only real findings from real runs
- [ ] `README.md` "What I learned" section is updated with concrete
      numbers from your runs (test count, run duration, cost on
      OpenRouter for full run vs cached run)
- [ ] `article/HASHNODE.md` exists, hits the 2,000-word target ±200
- [ ] `article/DISTRIBUTION.md` exists with X thread + LinkedIn post
- [ ] All test files have JSDoc comments above every test
- [ ] No `any`, `as unknown as`, or `// @ts-ignore` in any spec file
- [ ] No `OPENROUTER_API_KEY` value committed anywhere in the repo
- [ ] Git history is clean: one commit per phase, descriptive messages
      (`phase 2: marketing-content suite`, `phase 3: BUGS.md from run #4`,
      etc.)
- [ ] CI passes on the `main` branch (the workflow in
      `.github/workflows/test.yml` should run smoke on push)

---

## 10 · Hard rules — re-read before commit

1. No real personal data submitted through any form.
2. No final-step submission of `/refer`. Stop before the last "Submit".
3. No fabricated bugs in `BUGS.md` or the article.
4. No copyrighted text quoted longer than 15 words.
5. No secrets in the repo.
6. No tests against URLs not in section 4 of this brief.
7. No `runUserFlow` or `assert` from Passmark unless a specific test
   genuinely needs them (default to `runSteps`).
8. No editing of existing Phase 1 files except `BUGS.md`, `README.md`
   (only the "What I learned" section), and `RECON.md` (only to add
   newly verified routes — never to remove anything).
9. The user retains final review. After Phase 6, hand the repo back
   without publishing the article or posting to social.

---

## 11 · How to ask for help

If you encounter ambiguity that this brief does not resolve, do not
guess. Pause and ask the user one specific, narrow question. Examples
of good clarifying questions:

- *"The /refer form Step 3 has a field labelled 'GP details' — should I
  treat this as required for valid progression?"*
- *"Two of my crisis-safety tests fail because no public page mentions
  Samaritans or Shout. Should I report this as a finding, or relax the
  assertion?"*

Examples of bad questions (do not ask these):

- *"What should I name my variables?"* — use your judgement.
- *"Should I write the article in British or American English?"* — match
  the existing repo (British).

---

## 12 · Definition of done

You are done when the user can:

1. Clone the repo and run `npm install && npm test` against
   `https://sorca.life` and see ~45 tests pass (or fail with documented
   reasons in `BUGS.md`).
2. Open `article/HASHNODE.md` and paste it directly into Hashnode with
   only minor wording edits.
3. Open `article/DISTRIBUTION.md` and post the X thread and LinkedIn
   piece without rewriting them from scratch.
4. Submit the repo URL and the published Hashnode article to the
   hackathon by 2026-05-10, 23:59 PT, with confidence that the work is
   genuine, original, and meets all judging criteria (test coverage,
   assertion quality, article quality, social reach).

---

## Appendix A · Verified Passmark example, copy-paste safe

This is the canonical, working pattern. Use it as your starting template.

```ts
import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("Marketing — homepage positioning", () => {
  test.setTimeout(120_000);

  /**
   * Verifies that the homepage describes Sorca as a companion to therapy,
   * not as therapy itself. A copy regression that softened this would
   * pass any selector-based test but fail this semantic assertion.
   */
  test("Homepage positions Sorca as a companion, not a replacement", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: homepage positioning",
      steps: [
        { description: "Navigate to https://sorca.life" },
      ],
      assertions: [
        {
          assertion:
            "The page describes Sorca as a companion or supplement to therapy " +
            "and is clearly NOT positioning itself as a replacement for therapy " +
            "or as a therapy product itself",
        },
      ],
      test,
      expect,
    });
  });
});
```

---

## Appendix B · Run the suite — exact commands

```bash
# install (once)
npm install
npx playwright install --with-deps chromium

# verify wiring
npm run test:smoke

# build out and verify each suite as you go
npm test -- tests/marketing-content.spec.ts
npm test -- tests/self-referral.spec.ts
# ... etc

# full regression run
npm test

# open the report
npm run report
```

---

*End of brief. Begin with Phase 2, file 5.1 (`tests/marketing-content.spec.ts`).
Stop and ask the user only when section 11's bar is met.*