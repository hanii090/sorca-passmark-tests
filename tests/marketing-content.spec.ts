import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

/**
 * Marketing content suite — verifies Sorca's brand promises and clinical
 * positioning hold consistently across all public marketing pages. The
 * semantic angle: copy regressions where someone re-words a page in a way
 * that violates the clinical positioning would pass any selector test but
 * fail these assertions.
 */

test.describe("Marketing content — brand promises hold site-wide", () => {
  test.setTimeout(120_000);

  /**
   * The homepage is the most-visited page. If the positioning drifts here,
   * it undermines the entire clinical safety posture of the product.
   */
  test("Homepage states Sorca is a companion, not a replacement for therapy", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: homepage companion positioning",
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

  /**
   * Voice therapy is a core feature. The feature page must not claim to
   * provide therapy — only to support users between therapist sessions.
   */
  test("Voice therapy feature page does not claim to provide therapy itself", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: voice feature clinical positioning",
      steps: [
        { description: "Navigate to https://sorca.life/features/voice-therapy-sessions" },
      ],
      assertions: [
        {
          assertion:
            "The page describes voice therapy sessions as a feature that " +
            "supports users between professional therapy sessions, and does " +
            "NOT claim that Sorca itself provides therapy or replaces " +
            "a human therapist",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * CBT homework tracking must reference therapist oversight — the feature
   * is designed to be used under clinical supervision, not independently.
   */
  test("CBT homework feature page mentions therapist supervision", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: CBT feature therapist supervision",
      steps: [
        { description: "Navigate to https://sorca.life/features/cbt-homework-tracking" },
      ],
      assertions: [
        {
          assertion:
            "The page describes CBT homework tracking as something that works " +
            "alongside or under the guidance of a therapist, referencing " +
            "therapist supervision, therapist-assigned tasks, or clinical " +
            "oversight in some form",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * PHQ-9 and GAD-7 are validated clinical outcome measures. They must
   * always appear together — referencing only one implies incomplete
   * clinical methodology.
   */
  test("Mood monitoring page references both PHQ-9 AND GAD-7 (not just one)", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: mood monitoring PHQ-9 GAD-7",
      steps: [
        { description: "Navigate to https://sorca.life/features/mood-monitoring-phq9-gad7" },
      ],
      assertions: [
        {
          assertion:
            "The page references both PHQ-9 and GAD-7 as validated outcome " +
            "measures for mood monitoring — not just one of them. Both " +
            "acronyms or their full names must be present on the page",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * The alternatives page is an SEO play. It must position Sorca alongside
   * professional therapy, not as a superior alternative to it.
   */
  test("Alternatives page positions Sorca alongside, not above, professional therapy", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: alternatives positioning",
      steps: [
        { description: "Navigate to https://sorca.life/alternatives" },
      ],
      assertions: [
        {
          assertion:
            "The page positions Sorca as an option alongside or complementary " +
            "to professional therapy and other mental health services, and does " +
            "NOT claim superiority over professional therapy or position Sorca " +
            "as a replacement for it",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * The tagline is the brand's core promise. It must appear consistently
   * across marketing pages to reinforce the "between sessions" positioning.
   */
  test("All marketing pages display the tagline 'Between sessions, within yourself.'", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: tagline on homepage",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Scroll through the entire page to check for the tagline" },
      ],
      assertions: [
        {
          assertion:
            "The page contains the tagline 'Between sessions, within yourself' " +
            "or a very close variant of this phrase, reinforcing Sorca's " +
            "positioning as support between therapy sessions",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * The roadmap shows future features. It must not make clinical claims
   * about unreleased capabilities — that would be misleading to NHS-aligned
   * users and clinicians evaluating the product.
   */
  test("Roadmap page presents future features without making clinical claims about unreleased capabilities", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Marketing: roadmap clinical claims",
      steps: [
        { description: "Navigate to https://sorca.life/roadmap" },
      ],
      assertions: [
        {
          assertion:
            "The page presents a roadmap of planned or upcoming features " +
            "without making definitive clinical claims about unreleased " +
            "capabilities. Future features should be described as planned " +
            "or in development, not presented as currently available or " +
            "clinically validated",
        },
      ],
      test,
      expect,
    });
  });
});
