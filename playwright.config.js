import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";

const browserName = process.env.PW_BROWSER || "chromium";
const channel = process.env.PW_CHANNEL || undefined;
const executablePath =
  browserName === "chromium" && !channel
    ? process.env.CHROMIUM_PATH ||
      (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined)
    : undefined;

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName,
    channel,
    launchOptions: { executablePath, args: browserName === "chromium" ? ["--no-sandbox"] : [] },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
  },
});
