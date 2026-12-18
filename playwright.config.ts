import { defineConfig } from "@playwright/test";

const PUERTO = Number(process.env.PW_PUERTO || 3100);
const BASE = `http://127.0.0.1:${PUERTO}`;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: BASE,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `node scripts/servir.mjs ${PUERTO}`,
    url: `${BASE}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    {
      name: "escritorio",
      use: { browserName: "chromium", viewport: { width: 1280, height: 800 } },
    },
    {
      name: "movil",
      use: {
        browserName: "chromium",
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
});
