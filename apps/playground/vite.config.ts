import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Sem `alias`: o pacote resolve só pelo `exports` do `package.json`, ou seja,
// pelo `dist`, como num consumidor de verdade.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { host: "0.0.0.0", port: 16107, strictPort: true },
});
