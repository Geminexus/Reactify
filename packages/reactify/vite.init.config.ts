import path from "node:path";
import { defineConfig } from "vite";

// Build do `dist/kit-init.js`: o script de primeira pintura como arquivo
// clássico (IIFE, sem `import`/`export`), para quem usa CSP estrita
// (`script-src 'self'`). Roda depois do build da lib e não esvazia o `dist`.

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    lib: {
      entry: path.resolve(import.meta.dirname, "src/kit-init.entry.ts"),
      formats: ["iife"],
      name: "ReactifyKitInit",
      fileName: () => "kit-init.js",
    },
  },
});
