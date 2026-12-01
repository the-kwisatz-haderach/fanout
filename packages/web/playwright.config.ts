import { defineConfig, devices } from "@playwright/test";

// Not 3000/8000, so a `next dev` against the real api is never reused by mistake.
const WEB_PORT = 3100;
const STUB_API_PORT = 3101;

const webUrl = `http://localhost:${String(WEB_PORT)}`;
const stubApiUrl = `http://localhost:${String(STUB_API_PORT)}`;
const isCI = process.env.CI !== undefined;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: isCI,
  use: {
    baseURL: webUrl,
    trace: "retain-on-failure",
  },
  // Chromium on both sides of the `md:` breakpoint.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      // web isn't an ES module package; the stub's module syntax is detected instead.
      command: "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON e2e/support/stub-api.ts",
      url: `${stubApiUrl}/concerts`,
      env: { PORT: String(STUB_API_PORT) },
      reuseExistingServer: !isCI,
    },
    {
      // A production build, so tests exercise prerendering and caching as shipped.
      command: `next build && next start --port ${String(WEB_PORT)}`,
      url: webUrl,
      env: { API_URL: stubApiUrl },
      reuseExistingServer: !isCI,
      timeout: 300_000,
    },
  ],
});
