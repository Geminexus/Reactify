import path from "node:path";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";
import react from "@vitejs/plugin-react";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Stories como testes no Chromium: renderiza cada story, roda o `play` e o
// a11y. Um projeto por tema da barra (`claro`/`escuro`), porque o contraste AA
// vale nos dois.
function storiesProject(name: string, theme: "claro" | "escuro"): TestProjectInlineConfiguration {
  return {
    // Mesmos plugins da vitrine (React e Tailwind): a story roda com o CSS de
    // verdade, então o a11y mede o contraste dos tokens.
    extends: "./.storybook/vite.config.ts",
    // Pré-empacota o que o Vite só descobriria no meio da rodada: o shiki e as
    // línguas e temas que `src/lib/highlighter.tsx` importa sob demanda. Sem
    // isso, a descoberta tardia ("optimized dependencies changed. reloading")
    // recarrega o navegador no meio de um teste, e com cache de deps velho a
    // rodada já travou. Língua ou tema novo no highlighter entra nesta lista.
    optimizeDeps: {
      include: [
        "shiki/core",
        "shiki/engine/javascript",
        "shiki/themes/github-light-high-contrast.mjs",
        "shiki/themes/github-dark-default.mjs",
        // Tema alternativo da story "Tema" do CodeBlock.
        "shiki/themes/github-light-default.mjs",
        "shiki/themes/github-dark-dimmed.mjs",
        ...[
          "shellscript",
          "css",
          "diff",
          "html",
          "javascript",
          "json",
          "jsx",
          "markdown",
          "python",
          "sql",
          "tsx",
          "typescript",
          "yaml",
        ].map((lang) => `shiki/langs/${lang}.mjs`),
      ],
    },
    plugins: [
      storybookTest({
        configDir: path.join(import.meta.dirname, ".storybook"),
        // Link da falha aponta para a vitrine do `make kit:docs`.
        storybookUrl: "http://localhost:16006",
        initialGlobals: { theme },
      }),
    ],
    test: {
      name,
      browser: {
        enabled: true,
        headless: true,
        // Movimento reduzido: as peças trocam direto, sem animação de entrada.
        // Sem isso o a11y mede o contraste no meio do fade (texto ainda
        // translúcido) e a falha depende do relógio.
        provider: playwright({ contextOptions: { reducedMotion: "reduce" } }),
        instances: [{ browser: "chromium" }],
      },
    },
  };
}

// O painel Testes da vitrine roda o Vitest com `VITEST_STORYBOOK=true`, e o
// plugin dá então o mesmo nome (`storybook:<pasta>`) a todo projeto de
// stories: lá só cabe um. O painel testa o tema claro; o escuro fica para o
// `make kit:test-stories`.
const insideStorybook = process.env.VITEST_STORYBOOK === "true";

// Projetos: `unit` (jsdom, o `pnpm test`) e as stories (`stories-claro` e
// `stories-escuro`). As stories ficam aqui, e não em arquivo à parte, porque o
// painel Testes do Storybook procura o `storybookTest` neste arquivo. Cada
// script escolhe os seus com `--project`.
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
          // Zod 4 reexporta `z` como namespace (`import * as z; export { z }`), e o
          // pre-bundle do Vite 8 deixa `z` undefined no Vitest. Inlinar o zod faz o
          // Vitest transformá-lo pelo próprio pipeline.
          server: { deps: { inline: ["zod"] } },
        },
      },
      storiesProject("stories-claro", "claro"),
      ...(insideStorybook ? [] : [storiesProject("stories-escuro", "escuro")]),
    ],
  },
});
