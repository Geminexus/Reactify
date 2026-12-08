import { globSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

// Build da lib: um módulo ESM por arquivo de `src` (preserveModules), para que
// cada subcaminho do `exports` exista no `dist`. Os tipos saem do
// `tsconfig.build.json` e o CSS do `scripts/build-css.mjs`.

const srcDir = path.resolve(import.meta.dirname, "src");

// Teste, exemplo e o resto de `docs/` não vão para o pacote (as stories moram
// em `apps/storybook`). Mesma lista do `tsconfig.build.json`.
const excluded = [
  "**/*.test.*",
  "**/*.entry.ts",
  "**/*-examples.*",
  "**/*.fixture.*",
  "**/*.fixtures.*",
  "docs/**",
  "test/**",
];

const entries = Object.fromEntries(
  globSync("**/*.{ts,tsx}", { cwd: srcDir, exclude: excluded }).map((file) => [
    file.replace(/\.tsx?$/, ""),
    path.join(srcDir, file),
  ]),
);

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Sem minificação: o Tailwind do consumidor escaneia o `dist` atrás das
    // strings de classe, e elas precisam chegar intactas.
    minify: false,
    lib: { entry: entries, formats: ["es"] },
    rolldownOptions: {
      // Toda dependência e peer fica de fora: só o código do próprio pacote
      // (caminho relativo ou absoluto) entra no `dist`.
      // O `import "./x.css"` também fica de fora: o CSS sai do
      // `scripts/build-css.mjs` e o JS do `dist` mantém o import dele.
      external: (id) =>
        id.endsWith(".css") ||
        (!id.startsWith(".") && !path.isAbsolute(id) && !id.startsWith("\0")),
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
      },
    },
  },
});
