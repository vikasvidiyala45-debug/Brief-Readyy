import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3000", channel: "chrome" }, // uses the Chrome already on your computer
  projects: [{ name: "computer", use: { ...devices["Desktop Chrome"] } }, { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } }],
  webServer: { command: "npm run build && npm start", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000, env: { GEMINI_API_KEY: "" } },
});
