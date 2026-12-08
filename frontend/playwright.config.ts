import { defineConfig, devices } from "@playwright/test";

// E2E against the full Compose stack with the backend's fake LLM provider and AUTH_MODE=none:
//   LLM_PROVIDER=fake ENABLE_FAKE_PROVIDER=1 AUTH_MODE=none docker compose up -d
//   E2E_BASE_URL=http://localhost:8080 npm run e2e
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:8080",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
