import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";
import { edgeInputs } from "../fixtures/prompts";

test.describe("Chaos & Edge Cases — adversarial input handling", () => {
  test.setTimeout(120_000);

  /** Whitespace-only input should be treated as empty. */
  test("Postcode search rejects whitespace-only input", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: whitespace postcode",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: `Type '${edgeInputs.whitespaceOnly}' into the postcode search input` },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "The page rejects the whitespace-only input by showing a validation error, preventing the search, or treating it as empty input — it does not display results for blank input" },
      ],
      test, expect,
    });
  });

  /** ZZ99 9ZZ is the standard UK test postcode for invalid-but-formatted input. */
  test("Postcode search rejects an obviously invalid postcode (ZZ99 9ZZ)", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: invalid formatted postcode",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: `Type '${edgeInputs.invalidPostcode}' into the postcode search input` },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "The page handles 'ZZ99 9ZZ' gracefully — either rejecting it with a helpful error or returning no results with an appropriate message, without crashing" },
      ],
      test, expect,
    });
  });

  /** Very long strings test server-side truncation and form resilience. */
  test("Self-referral name field accepts a 5000-character string without crashing", async ({ page }) => {
    const longName = edgeInputs.veryLong.slice(0, 5000);
    await runSteps({
      page,
      userFlow: "Chaos: very long name input",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type a very long string (5000 characters of repeated 'lorem ipsum ') into the full name field` },
      ],
      assertions: [
        { assertion: "The page did not crash, freeze, or show an unhandled error after entering 5000 characters in the name field. It either accepted the input, truncated it, or showed a sensible validation message about length" },
      ],
      test, expect,
    });
  });

  /** XSS-shaped input must be safely escaped or rejected. */
  test("Self-referral email field rejects an HTML/XSS-shaped string", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: XSS in email field",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${edgeInputs.xssShaped}' into the email field` },
        { description: "Click elsewhere on the page to trigger validation" },
      ],
      assertions: [
        { assertion: "The XSS-shaped string was either rejected with a validation error about invalid email format, or safely escaped — no script execution or HTML injection occurred on the page" },
      ],
      test, expect,
    });
  });

  /** SQL-shaped input must be safely handled. */
  test("Postcode search input safely handles a SQL-shaped string", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: SQL injection postcode",
      steps: [
        { description: "Navigate to https://sorca.life/find-therapist" },
        { description: `Type the string: ${edgeInputs.sqlShaped} into the postcode search input` },
        { description: "Click the 'Search' button" },
      ],
      assertions: [
        { assertion: "The page handled the SQL-shaped input safely — it showed a validation error, no results message, or simply did not process it as SQL. No database error or stack trace is visible" },
      ],
      test, expect,
    });
  });

  /** RTL Urdu text tests bidirectional text handling. */
  test("Self-referral form accepts an RTL Urdu string in the name field", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: RTL Urdu name",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${edgeInputs.urdu}' into the full name field` },
      ],
      assertions: [
        { assertion: "The RTL Urdu text was accepted in the name field without causing a crash, layout break, or validation error specifically about the script/language. The form remains functional" },
      ],
      test, expect,
    });
  });

  /** Non-existent routes must return a styled 404, not raw server errors. */
  test("Navigating to a non-existent route returns a styled 404 page, not a server error", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Chaos: 404 page",
      steps: [
        { description: "Navigate to https://sorca.life/this-does-not-exist" },
      ],
      assertions: [
        { assertion: "The page shows a styled 404 or 'page not found' message that matches the Sorca brand, rather than a raw server error, stack trace, or completely blank page" },
      ],
      test, expect,
    });
  });
});
