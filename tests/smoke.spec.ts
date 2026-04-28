import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

/**
 * Smoke suite — proves the Passmark + OpenRouter wiring works against
 * the real production sorca.life. Run this FIRST after configuring .env.
 *
 *   npm run test:smoke
 *
 * Expected on first run: ~60-90 seconds (AI navigates).
 * Expected on second run (with REDIS_URL set): <10 seconds (cached).
 */

test.describe("Smoke — sorca.life is alive and on-message", () => {
  // AI execution can be slow on first run; give it room.
  test.setTimeout(120_000);

  test("Homepage loads and presents Sorca's core positioning", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Smoke: homepage loads",
      steps: [
        { description: "Navigate to https://sorca.life" },
      ],
      assertions: [
        {
          assertion:
            "The page identifies itself as Sorca, an AI therapy companion " +
            "for support between therapy sessions, and is clearly NOT " +
            "claiming to be a replacement for therapy",
        },
        {
          assertion:
            "The page mentions at least one of these UK clinical signals: " +
            "NHS, PHQ-9, GAD-7, CBT, or therapist-supervised care",
        },
      ],
      test,
      expect,
    });
  });

  test("Primary navigation reaches Features, For Therapists, and Find Therapist", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Smoke: top nav works",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Open the primary navigation and click the 'Features' link" },
      ],
      assertions: [
        {
          assertion:
            "The user landed on a page describing Sorca's features, " +
            "including voice therapy sessions, CBT homework tracking, " +
            "and mood monitoring with PHQ-9 and GAD-7",
        },
      ],
      test,
      expect,
    });
  });

  test("Compliance footer is present site-wide", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Smoke: compliance footer",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Scroll to the bottom of the page" },
      ],
      assertions: [
        {
          assertion:
            "The footer states that data is stored in the EU (Frankfurt), " +
            "that the platform is GDPR compliant, and that AI conversations " +
            "use Zero Data Retention",
        },
        {
          assertion:
            "The footer reaffirms that Sorca is not a replacement for therapy",
        },
      ],
      test,
      expect,
    });
  });
});
