import { defineConfig } from "@playwright/test";

// As jornadas críticas do site, sobre o build pré-renderizado do e2e
// (`build:e2e`: base `/Reactify/`, como no Pages, e o idioma de teste `en`).
// O `vite preview` sobe na 16108 dentro do container do teste, sem publicar
// a porta no host (o `docs:up` pode estar de pé nela). Um arquivo por
// jornada, todos em paralelo.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  use: { baseURL: "http://localhost:16108/Reactify/" },
  webServer: {
    command: "pnpm run preview:e2e",
    url: "http://localhost:16108/Reactify/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
