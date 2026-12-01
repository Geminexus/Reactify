import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Config própria da vitrine: o kit não tem app, então só React e Tailwind.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Docker com bind mount: sem polling o HMR não vê edição do host.
  server: { watch: { usePolling: true, interval: 300 } },
});
