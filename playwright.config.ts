import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4273";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  webServer: {
    command: "bunx vite preview --host 127.0.0.1 --port 4273 --strictPort",
    url: baseURL,
  },
});
