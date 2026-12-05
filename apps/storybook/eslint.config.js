import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Lint do app: as mesmas bases do pacote, sem as regras de fronteira (elas
// protegem o isolamento do kit, não o do app).
export default tseslint.config(
  // `legacy/` (MDX antigas e os blocos delas) é matéria-prima do site: não
  // passa por lint.
  {
    ignores: [
      "node_modules",
      "dist",
      "storybook-static",
      "test-results",
      "playwright-report",
      "legacy",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  eslintPluginPrettier,
);
