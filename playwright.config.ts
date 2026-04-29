import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";
import { configure } from "passmark";

// Load .env for OpenRouter key + any test-user creds
dotenv.config({ path: path.resolve(__dirname, ".env") });

// Wire Passmark to the OpenRouter gateway (per hackathon instructions).
// All AI calls (step execution + consensus assertions) route through this single key.
// Multi-model consensus: Claude (primary) + Gemini Flash (secondary) cross-check
// every assertion; Gemini Pro arbitrates disagreements.
configure({
  ai: {
    gateway: "openrouter",
    models: {
      stepExecution: "google/gemini-3.1-flash-lite-preview-20260303",
      assertionPrimary: "~anthropic/claude-haiku-latest",
      assertionSecondary: "google/gemini-3.1-flash-lite-preview-20260303",
      assertionArbiter: "google/gemini-3.1-pro-preview-20260219",
      utility: "google/gemini-3.1-flash-lite-preview-20260303",
    },
  },
});

export default defineConfig({
  testDir: "./tests",

  // Sequential execution by default so we don't hammer sorca.life or hit
  // OpenRouter rate limits. Flip to true once stable.
  fullyParallel: false,
  workers: process.env.CI ? 1 : 2,

  // CI safety
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,

  // Long timeout because AI step execution can take ~30s on first run
  // (cached runs are ms-fast — that's the whole point of Passmark).
  timeout: 120_000,
  expect: { timeout: 15_000 },

  // Two reporters: HTML for humans, list for terminal.
  reporter: [
    ["html", { open: "never" }],
    ["list"],
  ],

  use: {
    // Hackathon target: production sorca.life. No localhost.
    baseURL: process.env.SORCA_BASE_URL ?? "https://sorca.life",

    // Always headless on CI; honor user preference locally.
    headless: !!process.env.CI,

    // Record everything so the article has rich screenshots/videos.
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",

    // Realistic UK user agent — Sorca is a UK-targeted product.
    locale: "en-GB",
    timezoneId: "Europe/London",
    viewport: { width: 1440, height: 900 },

    // Action timeout — Passmark cached actions are fast, AI fallback is slow.
    actionTimeout: 30_000,
    navigationTimeout: 45_000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    // Optional: enable for cross-browser tests later.
    // {
    //   name: "mobile-safari",
    //   use: { ...devices["iPhone 14"] },
    // },
  ],

  // No webServer — we hit production sorca.life directly.
});
