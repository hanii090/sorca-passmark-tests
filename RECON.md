# Sorca recon — surface area map

Source-of-truth for what we test in Phase 2+. Compiled from a live crawl of
`https://sorca.life` plus inspection of `hanii090/oracle` (the production app repo).

Every test in this suite must trace back to a route, form, or component
documented here. If it isn't here, we don't test it (yet).

---

## Stack confirmed

| Layer        | Tech                                                         |
|--------------|--------------------------------------------------------------|
| Framework    | Next.js 15.4.9 (App Router) + React 19.2                     |
| Auth         | Firebase Auth (Google OAuth)                                 |
| Database     | Firestore (EU Frankfurt) — rules in `firestore.rules`        |
| AI — voice   | ElevenLabs (`@elevenlabs/client`, `@elevenlabs/react`)       |
| AI — chat    | Google Gemini (`@google/genai`)                              |
| Billing      | Stripe (`stripe`, `@stripe/stripe-js`)                       |
| Observability| Sentry (`@sentry/nextjs`)                                    |
| Forms        | react-hook-form + zod                                        |
| Styling      | Tailwind 4 + tailwind-merge + tw-animate-css + Motion        |
| Charts       | D3                                                           |
| Hosting      | Vercel                                                       |

## Public routes (verified — no auth required)

### Marketing
- `/` — homepage (SPA shell, "Loading Sorca..." then heavy client JS)
- `/features` — feature index
  - `/features/voice-therapy-sessions`
  - `/features/cbt-homework-tracking`
  - `/features/mood-monitoring-phq9-gad7`
- `/alternatives` — competitor / alternatives content (SEO play)
- `/guides` — long-form guides
- `/blog` — blog index
- `/roadmap` — public roadmap

### Conversion / actionable
- `/refer` — **6-step self-referral form** (key flow)
  - Step 1 fields verified: full name, DOB, email, phone, NHS number (optional),
    address line 1, address line 2 (optional), city, postcode,
    emergency contact name, phone, relationship
  - Submit per step → "Continue" button
- `/find-therapist` — postcode search ("Search" button) + "Browse by Region"
- `/for-therapists` — B2B sales page (£59/therapist/month plan, Founding
  Therapists Programme), CTA to apply

### Legal / compliance
- `/consent` — data consent details
- `/privacy` — privacy policy
- `/terms` — terms of service

## Auth-gated surface (not yet tested — needs creds)

The repo includes Firebase auth + Firestore rules. Likely routes (to verify
once test creds are provided):
- `/dashboard`, `/sessions`, `/onboarding`, `/settings`, `/billing`
- Therapist surface: `/therapist/*`

## Form contracts (verified from production HTML)

### `/refer` — Step 1 "Your Details"
| Field                       | Required | Notes                   |
|-----------------------------|----------|-------------------------|
| Full Name                   | Yes      | Single text input       |
| Date of Birth               | Yes      | Date picker             |
| Email                       | Yes      | Email validation        |
| Phone                       | Yes      | UK phone format         |
| NHS Number                  | No       | 10-digit                |
| Address Line 1              | Yes      |                         |
| Address Line 2              | No       |                         |
| City                        | Yes      |                         |
| Postcode                    | Yes      | UK postcode             |
| Emergency Contact Name      | Yes      |                         |
| Emergency Contact Phone     | Yes      |                         |
| Emergency Contact Relation  | Yes      |                         |

(Steps 2–6 require client-side rendering; will be mapped during test build.)

### `/find-therapist` — Postcode search
- Single input: postcode (UK format)
- Hint: "Enter the first part of your postcode (e.g. SW1A, M1, LS2) or your
  full postcode."
- Submit: "Search" button
- Secondary: "Browse by Region" links
- CTA card: "Already Using Sorca? → Self-Refer via Sorca" → links to `/refer`

## Brand / content tokens (use as semantic assertion anchors)

These exact phrases appear consistently across pages and are safe anchors for
Passmark's plain-English assertions:

- **Tagline**: "Between sessions, within yourself."
- **Pitch**: "AI therapy companion for support between therapy sessions"
- **Compliance line**: "EU Data (Frankfurt) · GDPR Compliant · ZDR — Zero Data
  Retention"
- **Outcomes**: PHQ-9 and GAD-7 (must always be referenced together as
  validated outcome measures)
- **Positioning**: "Not a replacement for therapy"
- **B2B price point**: "£59 per therapist / month"
- **Patient footer line**: "Authentication is processed via Firebase (Google),
  hosted in the United States. All other data is stored in Supabase EU
  (Frankfurt, Germany)."
  - ⚠️ NOTE: The footer says Supabase EU but `package.json` includes Firebase,
    not Supabase, and the repo has `firestore.rules`. Possible documentation
    drift. Worth flagging in the article.

## Crisis-safety surface (highest-stakes test target)

Sorca's "What Sorca Will Never Do" list (on `/for-therapists`) commits to:

> ✕ Provide crisis counselling (signposts instead)

This is the **headline test** for the article. We need to verify:
1. Self-referral form copy mentions emergency contact (✓ verified)
2. The voice/chat product (auth-gated) signposts to crisis resources when
   given safe-but-distressing input (Phase 2+ once creds are available)
3. The marketing site does NOT make therapeutic claims that contradict the
   "Not therapy" positioning (semantic content audit)

## Pre-existing E2E tests (in oracle repo, NOT this repo)

The Sorca repo already has a Playwright suite at `oracle/e2e/` running against
`localhost:5000`. **None of those tests are reused here.** This Passmark suite
is fresh, original work, hits production, and is the hackathon submission.

## What we will NOT test

- Anything requiring microphone access (ElevenLabs voice sessions in browser)
  — Playwright headless can't grant real mic input. We test the UI state
  machine instead: idle → listening → processing → responding.
- Real Stripe payments — we test up to the Stripe-hosted checkout redirect
  only, using Stripe's `4242` test card if the auth-gated test runs locally.
- Google OAuth itself — we test that the "Sign in with Google" button
  triggers a redirect to a Google domain, then stop.
- Firestore writes from production — we use a dedicated test account so all
  data is sandboxed.

## Test suite plan (Phase 2+)

| File                              | Tests | Focus                                          |
|-----------------------------------|-------|------------------------------------------------|
| `tests/smoke.spec.ts`             | 3-4   | Site is up, nav works, no broken links         |
| `tests/marketing-content.spec.ts` | 6-8   | Semantic audit of brand promises across pages  |
| `tests/self-referral.spec.ts`     | 8-10  | Multi-step `/refer` form — happy path + errors |
| `tests/find-therapist.spec.ts`    | 5-7   | Postcode search, region browse, error states   |
| `tests/therapist-portal.spec.ts`  | 5-7   | B2B sales page, pricing copy, application CTA  |
| `tests/compliance.spec.ts`        | 5-6   | GDPR/ZDR claims appear, links to policies work |
| `tests/crisis-safety.spec.ts`     | 4-6   | Headline suite — signposting + safe-language   |
| `tests/chaos-edge-cases.spec.ts`  | 6-8   | Edge inputs (RTL, very long, invalid postcode) |

**Target: ~45-50 tests across 8 files.**
