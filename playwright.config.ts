import { defineConfig } from "@playwright/test";

const PORT = 3107;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 0,
    },
  },
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  outputDir: "node_modules/.tmp/visual-results",
  projects: [
    { name: "mobile", use: { viewport: { height: 844, width: 390 } } },
    { name: "desktop", use: { viewport: { height: 900, width: 1280 } } },
  ],
  reporter: "list",
  snapshotPathTemplate: "{testDir}/baselines/{projectName}/{testFileName}/{arg}-{platform}{ext}",
  testDir: "visual",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    browserName: "chromium",
    contextOptions: { reducedMotion: "reduce" },
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "UTC",
  },
  webServer: {
    command: "node --import ./visual/support/fediverse.ts .output/server/index.mjs",
    env: { PORT: String(PORT), TZ: "UTC" },
    reuseExistingServer: false,
    url: `http://127.0.0.1:${PORT}/`,
  },
});
