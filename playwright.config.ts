import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  use: {
    channel: process.env.RJ_BROWSER_CHANNEL || "chrome",
    baseURL: "http://127.0.0.1:4186",
    viewport: { width: 1920, height: 1080 },
  },
  webServer: {
    command: "npm run start -- --host 127.0.0.1 --port 4186 --strictPort",
    url: "http://127.0.0.1:4186",
    reuseExistingServer: false,
  },
});
