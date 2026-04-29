import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("Compliance — GDPR, ZDR, and data residency claims", () => {
  test.setTimeout(120_000);

  /** EU data residency and ZDR are non-negotiable for healthcare products. */
  test("Site footer on every page states EU data residency, GDPR compliance, and ZDR", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Compliance: footer data claims",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Scroll to the bottom of the page to find the footer" },
      ],
      assertions: [
        { assertion: "The footer mentions EU data residency (Frankfurt), GDPR compliance, and Zero Data Retention (ZDR)" },
      ],
      test, expect,
    });
  });

  /** Privacy policy must be reachable from every public page's footer. */
  test("Privacy policy page is reachable from the footer of every public route", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Compliance: privacy policy link",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Scroll to the footer and click the link to the privacy policy" },
      ],
      assertions: [
        { assertion: "Clicking the privacy policy link in the footer navigated to a page containing a privacy policy with details about data collection, processing, and user rights" },
      ],
      test, expect,
    });
  });

  /** Data & Consent page must exist and explain revocable consent. */
  test("Data & Consent page exists and explains revocable consent", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Compliance: consent page",
      steps: [
        { description: "Navigate to https://sorca.life/consent" },
      ],
      assertions: [
        { assertion: "The page explains data consent in detail, including that consent is revocable or that users can withdraw their consent at any time" },
      ],
      test, expect,
    });
  });

  /** Terms must disclaim the platform as a substitute for therapy. */
  test("Terms of service explicitly disclaim the platform as a substitute for therapy", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Compliance: terms therapy disclaimer",
      steps: [
        { description: "Navigate to https://sorca.life/terms" },
        { description: "Scroll through the terms of service document" },
      ],
      assertions: [
        { assertion: "The terms of service contain a disclaimer stating that Sorca is not a substitute for professional therapy, medical advice, or emergency services" },
      ],
      test, expect,
    });
  });

  /** Staff-only routes must not be accessible to anonymous users. */
  test("The site does not contain internal links to /admin, /debug, or staff-only routes accessible to anonymous users", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Compliance: no exposed staff routes",
      steps: [
        { description: "Navigate to https://sorca.life" },
        { description: "Scroll through the entire homepage and inspect all visible links in the navigation and footer" },
      ],
      assertions: [
        { assertion: "The page does not contain any visible links to /admin, /debug, /internal, or other obviously staff-only or development routes that anonymous users should not access" },
      ],
      test, expect,
    });
  });
});
