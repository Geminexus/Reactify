import path from "node:path";
import { defineConfig } from "vitest/config";
import { kitAlias } from "../storybook/.storybook/kit-alias";

// Config própria dos unitários do site: sem o plugin do React Router (que
// monta o app inteiro), só o alias do kit para os helpers.
export default defineConfig({
  resolve: { alias: kitAlias(path.resolve(import.meta.dirname, "../../packages/reactify/src")) },
  test: {
    name: "docs",
    environment: "node",
    include: ["app/**/*.test.ts", "scripts/**/*.test.mjs"],
  },
});
