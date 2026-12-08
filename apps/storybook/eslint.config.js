import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Lint do app: as mesmas bases do pacote, sem as regras de fronteira (elas
// protegem o isolamento do kit, não o do app).

// O `kitAlias` resolve qualquer arquivo de `src`; esta regra deixa passar só o
// que o `exports` do pacote publica (raiz, `components/*`, `primitives`,
// `foundations/*`, `styles/*`, `storybook/*`, `helpers` e os `lib/…` de setup).
const setupLib = [
  "kit-provider",
  "kit-defaults",
  "theme",
  "messages",
  "messages/en-US",
  "icons",
  "customization",
  "data-state",
  "highlighter",
].join("|");
const internalKitImport = {
  regex: `^@geminexus/reactify/(?!(components|primitives|foundations|styles|storybook)(/|$)|helpers$|kit-init\\.js$|lib/(${setupLib})$)`,
  message:
    "Interno do kit sem caminho público: use o equivalente público (`helpers`, `lib/<setup>`…) ou teste no unitário do pacote.",
};
// Caminho relativo para dentro do pacote fura a regra acima (e o `exports`).
const relativeKitImport = {
  regex: "(^|/)packages/reactify(/|$)",
  message: "Importe o kit pelo nome público (`@geminexus/reactify…`), não por caminho relativo.",
};

export default tseslint.config(
  {
    ignores: ["node_modules", "dist", "storybook-static", "test-results", "playwright-report"],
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
      "no-restricted-imports": ["error", { patterns: [internalKitImport, relativeKitImport] }],
    },
  },
  // A story mostra o estado da peça, não o layout do app: grade e troca por
  // largura saem da peça (prop por breakpoint) ou dos helpers, como no site.
  {
    files: ["stories/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXAttribute[name.name='className'] Literal[value=/(^|\\s)(max-)?(sm|md|lg|xl|@kit-(sm|md|lg|xl)|@max-kit-(sm|md|lg|xl)):/]",
          message:
            "Classe de breakpoint na story: use a prop por breakpoint da peça, o hideClass/useResponsiveClasses ou uma grade sem breakpoint (auto-fit).",
        },
      ],
    },
  },
  {
    // Exceção única ao caminho relativo: o manager do Storybook é empacotado
    // à parte, sem o alias do Vite (`kitAlias`), e lê as cores do fonte.
    files: [".storybook/manager.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [internalKitImport] }] },
  },
  eslintPluginPrettier,
);
