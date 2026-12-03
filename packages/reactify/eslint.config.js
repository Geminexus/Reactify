import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// O kit é reaproveitável em outro projeto: só importa de si mesmo, por caminho
// relativo, e de pacotes npm. Rota, `lib/api`, Orval e domínio ficam no app.
const cnRestriction = {
  // O `cn` padrão lê a escala tipográfica do kit (`text-ui`…) como cor; o
  // `shadcn add` trouxe os primitivos com `from "cn"`; o lint obriga o do kit.
  name: "cn",
  message: "Importe `cn` de lib/utils do kit: ele conhece a escala tipográfica do kit.",
};
const appAliasPattern = {
  regex: "^@/",
  message: "`@/` é alias do app; o kit importa de si mesmo por caminho relativo.",
};
const detourPattern = {
  // `pasta/..` some da conta de profundidade abaixo; escreva o caminho direto.
  regex: "(^|/)[^/]*[^/.][^/]*/\\.\\.(/|$)",
  message: "Caminho com `pasta/..`: escreva o caminho relativo direto.",
};

// Um bloco por profundidade abaixo da raiz do pacote: em `src/a/x.ts` (dois
// níveis) até `../../` fica no pacote, e o terceiro `../` já sai dele.
const MAX_DEPTH = 8;
function boundaryBlock(files, depth, escapeRegex) {
  return {
    files,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [cnRestriction],
          patterns: [
            appAliasPattern,
            detourPattern,
            {
              regex: escapeRegex,
              message: "O caminho sai de packages/reactify: o kit só importa de si mesmo e do npm.",
            },
          ],
        },
      ],
    },
  };
}
const levels = Array.from({ length: MAX_DEPTH + 1 }, (_, depth) => depth);
const boundaryBlocks = levels.map((depth) =>
  boundaryBlock([`${"*/".repeat(depth)}*.{ts,tsx}`], depth, `^(\\./)?(\\.\\.(/|$)){${depth + 1},}`),
);
// Exceção única: toda story importa o `preview` da vitrine (`apps/docs`), onde a
// config do Storybook vive. Qualquer outro caminho que saia do pacote segue
// proibido. Vem depois dos blocos acima, então vence neles.
const storyBlocks = levels.map((depth) =>
  boundaryBlock(
    [`${"*/".repeat(depth)}*.stories.tsx`],
    depth,
    `^(\\./)?(\\.\\.(/|$)){${depth + 1},}(?!(\\.\\./)*apps/docs/\\.storybook/preview$)`,
  ),
);

export default tseslint.config(
  { ignores: ["dist", "storybook-static", "coverage"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // Tamanho é aviso, nunca erro; teste fica de fora (a suíte cresce por cenário).
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}", "**/*.spec.{ts,tsx}"],
    rules: {
      "max-lines": ["warn", { max: 500, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["warn", { max: 150, skipBlankLines: true, skipComments: true }],
    },
  },
  ...boundaryBlocks,
  ...storyBlocks,
  eslintPluginPrettier,
);
