import { defineConfig } from "@playwright/test";

// O `vite preview` serve o build do playground no mesmo container do teste;
// a porta não é publicada no host.
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: { baseURL: "http://localhost:16107" },
  webServer: {
    command: "pnpm exec vite preview",
    url: "http://localhost:16107",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
