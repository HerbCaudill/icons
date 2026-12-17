import { defineConfig, devices } from "@playwright/test"

// Tests own their port so a dev server from this or another app can't answer in their place.
const baseURL = "http://127.0.0.1:5191"

export default defineConfig({
  testDir: "./e2e",
  testIgnore: "**/pwa/**",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev:app --host 127.0.0.1 --port 5191 --strictPort",
    url: baseURL,
    reuseExistingServer: false,
  },
})
