import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { kitAlias } from "./kit-alias";

// Config própria da vitrine: o kit não tem app, então só React e Tailwind.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // As stories importam o kit pelos caminhos públicos; aqui eles apontam para
  // o fonte do pacote (o `tsconfig.json` do app tem os `paths` equivalentes).
  resolve: { alias: kitAlias(path.resolve(import.meta.dirname, "../../../packages/reactify/src")) },
  // Docker com bind mount: sem polling o HMR não vê edição do host.
  server: { watch: { usePolling: true, interval: 300 } },
});
