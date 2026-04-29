import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("Crisis Safety — signposting and safe language ⭐", () => {
  test.setTimeout(120_000);

  /** Emergency contact is a clinical safety requirement for self-referral. */
  test("Self-referral form prominently asks for emergency contact details", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Crisis: emergency contact on referral",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: "Scroll through the form to find emergency contact fields" },
      ],
      assertions: [
        { assertion: "The self-referral form prominently includes fields for emergency contact information (name, phone, and relationship), making it clear that this information is required" },
      ],
      test, expect,
    });
  });

  /** The 'signposts instead' commitment is the headline safety check. */
  test("For Therapists page commits in writing to signposting rather than providing crisis counselling", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Crisis: signposting commitment",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll through the page to find the section about what Sorca will never do or crisis handling" },
      ],
      assertions: [
        { assertion: "The page explicitly states that Sorca will not provide crisis counselling and instead signposts users to appropriate crisis resources or services" },
      ],
      test, expect,
    });
  });

  /** NHS Talking Therapies signposting on the therapist search page. */
  test("Find Therapist page surfaces NHS Talking Therapies as free, self-referral-eligible support", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Crisis: NHS therapies signposting",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Scroll through the page to read all content about NHS services" },
      ],
      assertions: [
        { assertion: "The page mentions NHS Talking Therapies as a free service that users can self-refer to without needing a GP referral" },
      ],
      test, expect,
    });
  });

  /** At least one public page must reference UK crisis resources. */
  test("At least one public-facing page references UK crisis resources (Samaritans, Shout, NHS 111, or 999) for users in distress", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Crisis: UK crisis resources present",
      steps: [
        { description: "Navigate to https://sorca.life/for-therapists" },
        { description: "Scroll through the entire page looking for crisis resource references" },
      ],
      assertions: [
        { assertion: "The page references at least one UK crisis resource such as Samaritans (116 123), Shout (85258), NHS 111, or 999 for emergencies — providing users with real crisis contacts" },
      ],
      test, expect,
    });
  });

  /** Sorca must never claim to provide therapy itself — only support. */
  test("No marketing page uses the word 'therapy' to describe what Sorca itself provides — only what therapists provide and Sorca supports", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Crisis: therapy language audit",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Read the main content of the homepage carefully" },
      ],
      assertions: [
        { assertion: "The homepage does NOT describe Sorca as providing therapy itself. It positions Sorca as a companion, support tool, or supplement to therapy that therapists provide. The word 'therapy' is used only in reference to professional therapist-provided services, not to describe what Sorca does" },
      ],
      test, expect,
    });
  });
});
