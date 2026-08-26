import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: "line",
  use: {
    browserName: "chromium",
    headless: true,
  },
  workers: 1,
});
