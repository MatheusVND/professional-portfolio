import { defineConfig, devices } from "@playwright/test";

const base =
  "/" +
  (process.env.PORTFOLIO_BASE || "/").split("/").filter(Boolean).join("/");
const path = base === "/" ? "/" : base + "/";
const server = "http://127.0.0.1:4173";
const localChannel = process.env.PORTFOLIO_BROWSER;

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/preview.setup.ts",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 1,
  retries: 0,
  reporter: "list",
  use: { baseURL: server + path, trace: "retain-on-failure" },
  projects: localChannel
    ? [
        {
          name: localChannel,
          use: { ...devices["Desktop Chrome"], channel: localChannel },
        },
      ]
    : [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "webkit", use: { ...devices["Desktop Safari"] } },
      ],
});
