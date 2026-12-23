import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  globalSetup: "./tests/server.ts",
  use: { channel: "msedge", baseURL: "http://localhost:5181" },
});
