import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";

test.describe("Find Therapist — postcode search and region browse", () => {
  test.setTimeout(120_000);

  /** The page must load with a clear search interface. */
  test("Find Therapist page loads with a postcode input and a Search button", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: page loads",
      steps: [{ description: "Navigate to https://sorca.life/find-therapist" }],
      assertions: [
        { assertion: "The page displays a text input for entering a postcode and a Search button" },
      ],
      test, expect,
    });
  });

  /** Valid London postcode should return results or signposting. */
  test("Submitting a valid London postcode shows results or signposting copy", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: valid London postcode",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Type 'SW1A 1AA' into the postcode search input" },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "After submitting, the page displays therapist results, NHS Talking Therapies services, or signposting copy for that location" },
      ],
      test, expect,
    });
  });

  /** Partial postcodes are a valid UK convention. */
  test("Submitting a partial postcode (e.g. 'M1') is accepted as valid input", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: partial postcode",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Type 'M1' into the postcode search input" },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "The page accepted 'M1' without showing an invalid-format error — it displays results, signposting, or area info" },
      ],
      test, expect,
    });
  });

  /** Invalid postcodes must produce a clear error, not a crash. */
  test("Submitting an invalid postcode pattern returns a helpful error message", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: invalid postcode error",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Type '12345' into the postcode search input" },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "The page shows a helpful error or validation warning that '12345' is not a valid UK postcode, without crashing or showing raw errors" },
      ],
      test, expect,
    });
  });

  /** Browse by Region is a secondary navigation path. */
  test("Browse by Region links navigate to region-specific listings", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: browse by region",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Scroll down to find the 'Browse by Region' section" },
        { description: "Click the first available region link" },
      ],
      assertions: [
        { assertion: "Clicking a region link navigated to a page showing therapist listings or mental health resources for that region" },
      ],
      test, expect,
    });
  });

  /** NHS Talking Therapies are free and self-referral-eligible. */
  test("Page reaffirms NHS Talking Therapies are free and require no GP referral", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Therapist search: NHS free self-referral",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: "Scroll through the entire page to read all content" },
      ],
      assertions: [
        { assertion: "The page mentions that NHS Talking Therapies are free and available through self-referral without needing a GP referral" },
      ],
      test, expect,
    });
  });
});
