import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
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
});
