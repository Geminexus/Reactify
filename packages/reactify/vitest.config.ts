import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Testes de fronteira: leem `dist` e o tarball, então só rodam depois do build
// (`make test:exports` e `make test:pack`) e ficam fora do `unit`.
const boundaryTests = [
  "src/exports.test.ts",
  "scripts/declared-deps.test.ts",
  "scripts/pack-check.test.ts",
];

// Projetos `unit` (o `pnpm test`) e `boundary` (pós-build), ambos em jsdom. As
// stories como testes vivem em `apps/storybook/vitest.config.ts`.
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        test: {
          name: "unit",
          environment: "jsdom",
          globals: true,
          setupFiles: ["./src/test/setup.ts"],
          css: true,
          include: ["src/**/*.{test,spec}.{ts,tsx}"],
          exclude: [...configDefaults.exclude, ...boundaryTests],
          // Zod 4 reexporta `z` como namespace (`import * as z; export { z }`), e o
          // pre-bundle do Vite 8 deixa `z` undefined no Vitest. Inlinar o zod faz o
          // Vitest transformá-lo pelo próprio pipeline.
          server: { deps: { inline: ["zod"] } },
        },
      },
      {
        test: {
          name: "boundary",
          // jsdom: o `./storybook/*` (via `storybook/theming`) lê `document` ao
          // carregar, como no navegador do consumidor.
          environment: "jsdom",
          include: boundaryTests,
        },
      },
    ],
  },
});
