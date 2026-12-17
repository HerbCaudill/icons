import { defineConfig, devices } from "@playwright/test"

// Real service-worker updates need a production build, on a port no other server shares.
const baseURL = "http://127.0.0.1:5192"

export default defineConfig({
  testDir: "./e2e/pwa",
  reporter: "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "production-chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm build && pnpm preview --host 127.0.0.1 --port 5192 --strictPort",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
  },
})
