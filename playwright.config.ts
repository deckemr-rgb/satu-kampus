import { defineConfig } from "@playwright/test";

// Tes browser memakai database terpisah yang diisi ulang dari seed setiap kali server dinyalakan.
const DB_E2E = "data/e2e.db";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3100",
    browserName: "chromium",
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run db:seed && npm run start -- -p 3100",
    url: "http://127.0.0.1:3100/demo/ringkasan",
    reuseExistingServer: false,
    timeout: 120000,
    env: { DB_PATH: DB_E2E },
  },
});
