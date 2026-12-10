import { resolve } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Sem `alias`: o pacote resolve só pelo `exports` do `package.json`, ou seja,
// pelo `dist`, como num consumidor de verdade. Duas páginas: o formulário de
// pedido (`index.html`, alvo do e2e) e as telas de prova do canvas
// (`lista.html`).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        lista: resolve(import.meta.dirname, "lista.html"),
      },
    },
  },
  preview: { host: "0.0.0.0", port: 16107, strictPort: true },
});
