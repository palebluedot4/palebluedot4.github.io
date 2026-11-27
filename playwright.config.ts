import { defineConfig, devices } from "@playwright/test";

// Browser smoke tests of the built site in dist/, which `make e2e` builds
// first. No web server: the spec answers requests to the fake origin below
// from dist/ itself, so the tests run offline.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://site.test",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
