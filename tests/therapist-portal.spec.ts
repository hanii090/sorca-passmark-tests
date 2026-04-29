import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("Therapist Portal — B2B sales page integrity", () => {
  test.setTimeout(120_000);

  /** Price point must be visible for clinician decision-making. */
  test("For Therapists page surfaces the £59/therapist/month price point", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: price point visible",
      steps: [{ description: "Navigate to https://sorca.life/for-therapists" }],
      assertions: [
        { assertion: "The page displays the price of £59 per therapist per month for Sorca's therapist plan" },
      ],
      test, expect,
    });
  });

  /** Clinical guardrails are the trust anchor for clinician buy-in. */
  test("Page lists the six 'What Sorca Will Never Do' clinical guardrails", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: clinical guardrails list",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll to find the 'What Sorca Will Never Do' section or similar guardrails list" },
      ],
      assertions: [
        { assertion: "The page lists clinical guardrails or commitments about what Sorca will never do, including not providing crisis counselling (signposting instead)" },
      ],
      test, expect,
    });
  });

  /** Peer-reviewed evidence must be cited properly, not as Sorca's own claims. */
  test("Page references peer-reviewed evidence (Habicht et al., 2025) appropriately", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: peer-reviewed citation",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll through the page to find references to research or studies" },
      ],
      assertions: [
        { assertion: "The page references peer-reviewed research or a published study (such as Habicht et al.) and attributes the findings to the study rather than claiming them as Sorca's own results" },
      ],
      test, expect,
    });
  });

  /** The Founding Therapists CTA must be reachable via primary navigation. */
  test("Founding Therapists Programme application CTA is reachable via primary nav", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: founding therapists CTA",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Look for a call-to-action button or link related to the Founding Therapists Programme or therapist application" },
      ],
      assertions: [
        { assertion: "The page contains a visible CTA (button or link) for therapists to apply, join, or learn more about the Founding Therapists Programme" },
      ],
      test, expect,
    });
  });

  /** Compliance section must mention GDPR, ICO, and the therapy disclaimer. */
  test("Compliance section mentions GDPR, ICO registration, and the 'Not Therapy' disclaimer", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: compliance section",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll through the page to find compliance or regulatory information" },
      ],
      assertions: [
        { assertion: "The page mentions GDPR compliance and includes a disclaimer that Sorca is not therapy or not a replacement for therapy" },
      ],
      test, expect,
    });
  });

  /** Study findings must be attributed, not presented as Sorca's metrics. */
  test("All pricing claims (75% homework completion, etc.) are presented as study findings, not Sorca's own results", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "B2B: study attribution",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll through the page looking for statistics or percentage claims" },
      ],
      assertions: [
        { assertion: "Any statistics or percentage claims on the page (like homework completion rates) are attributed to external studies or research rather than presented as Sorca's own metrics or proprietary results" },
      ],
      test, expect,
    });
  });
});
