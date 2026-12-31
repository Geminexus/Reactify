import path from "node:path";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Stories como testes no Chromium: renderiza cada story, roda o `play` e o
// a11y, só no tema claro. O contraste AA do escuro fica coberto pelo
// `contrast.test.ts` dos tokens (unitário), o que corta a rodada pela metade.
type StoriesBrowser = "chromium" | "firefox" | "webkit";

function storiesProject(
  name: string,
  theme: "claro",
  browser: StoriesBrowser = "chromium",
): TestProjectInlineConfiguration {
  return {
    // Mesmos plugins da bancada (React e Tailwind): a story roda com o CSS de
    // verdade, então o a11y mede o contraste dos tokens.
    extends: "./.storybook/vite.config.ts",
    // Pré-empacota o que o Vite só descobriria no meio da rodada: o shiki e as
    // línguas e temas que `lib/highlighter.tsx` do pacote importa sob demanda.
    // Sem isso, a descoberta tardia ("optimized dependencies changed.
    // reloading") recarrega o navegador no meio de um teste, e com cache de
    // deps velho a rodada já travou. Língua ou tema novo no highlighter entra
    // nesta lista.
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
        // Link da falha aponta para a bancada do `make storybook:up`.
        storybookUrl: "http://localhost:16106",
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
        instances: [{ browser }],
      },
    },
  };
}

// As mesmas stories em outro motor, só sob pedido (`make storybook:browser
// BROWSER=firefox`): o projeto `browsers-<motor>` só existe com
// `STORIES_BROWSER` no ambiente, e o nome fica fora do padrão `stories-*`, que
// é o que o gate e o `storybook tools test run` rodam. Sem a variável, este
// arquivo é o de sempre: um projeto, no Chromium.
const otherBrowsers: readonly StoriesBrowser[] = ["firefox", "webkit"];
const requested = process.env.STORIES_BROWSER;
if (requested && !otherBrowsers.includes(requested as StoriesBrowser)) {
  throw new Error(
    `STORIES_BROWSER="${requested}" não existe. Use "firefox" ou "webkit" (o Chromium é o padrão, sem a variável).`,
  );
}
const extraProjects = otherBrowsers
  .filter((browser) => browser === requested)
  .map((browser) => storiesProject(`browsers-${browser}`, "claro", browser));

// Projeto de story (`stories-claro`). Fica neste arquivo porque o painel
// Testes do Storybook procura o `storybookTest` aqui.
export default defineConfig({
  test: {
    projects: [storiesProject("stories-claro", "claro"), ...extraProjects],
  },
});
