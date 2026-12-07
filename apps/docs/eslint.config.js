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
  regex: `^@geminexus/reactify/(?!(components|primitives|foundations|styles|storybook)(/|$)|helpers$|lib/(${setupLib})$)`,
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
    ignores: [
      "node_modules",
      "build",
      "build-e2e",
      "build-agent-guide",
      "build-shots",
      "build-pages",
      ".react-router",
      "test-results",
      "playwright-report",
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
      "no-restricted-imports": ["error", { patterns: [internalKitImport, relativeKitImport] }],
    },
  },
  // Os exemplos são o código que quem lê copia: as regras do kit valem aqui
  // como erro, não como texto do guia (`docs/agents/site-de-docs.md`).
  {
    files: ["examples/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='className'] Literal[value=/(^|\\s)truncate(\\s|$)/]",
          message:
            "Texto cortado em silêncio: use o TruncatedText do kit (abre o texto inteiro no foco) ou deixe quebrar (break-words).",
        },
        {
          selector:
            "JSXAttribute[name.name='className'] TemplateElement[value.raw=/(^|\\s)truncate(\\s|$)/]",
          message:
            "Texto cortado em silêncio: use o TruncatedText do kit (abre o texto inteiro no foco) ou deixe quebrar (break-words).",
        },
        {
          selector: "JSXOpeningElement[name.name=/^[a-z]/] > JSXAttribute[name.name='title']",
          message:
            "O title nativo não abre no teclado nem no toque: use o Tooltip ou o TruncatedText do kit.",
        },
        {
          selector:
            "JSXAttribute[name.name='className'] Literal[value=/(^|\\s)(max-)?(sm|md|lg|xl|@kit-(sm|md|lg|xl)|@max-kit-(sm|md|lg|xl)):/]",
          message:
            "Classe de breakpoint no uso de uma peça: use a prop por breakpoint (cols, direction, hide, block…) ou o hideClass/useResponsiveClasses.",
        },
      ],
    },
  },
  // Os scripts do build (o gerador da API e o corte do Pagefind) rodam no Node.
  {
    extends: [js.configs.recommended],
    files: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: globals.node,
    },
    // Tirar um campo do objeto por desestruturação (`{ highlight, ...rest }`) vale.
    rules: { "no-unused-vars": ["error", { ignoreRestSiblings: true }] },
  },
  eslintPluginPrettier,
);
