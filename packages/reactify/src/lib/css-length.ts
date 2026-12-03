const TOKEN_PATTERN = /^\d+(\.\d+)?$/;
const LENGTH_PATTERN = /^-?(\d+(\.\d+)?|\.\d+)(px|rem|em|vh|dvh|svh|%)$/;
const FUNCTION_PATTERN = /^(var|calc|min|max|clamp|env)\(([^;{}]*)\)$/;

/**
 * Uma única chamada de função CSS, com os parênteses de dentro balanceados:
 * `calc(1px) calc(2px)` e `var(--a))` casam com o padrão, mas não passam aqui.
 */
function isSingleFunctionCall(value: string): boolean {
  const args = FUNCTION_PATTERN.exec(value)?.[2];
  if (args === undefined) return false;
  let depth = 0;
  for (const char of args) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/**
 * Converte um comprimento em valor CSS. Número puro (`"4"`) é token de
 * espaçamento (4 × `--spacing`); comprimento (`px|rem|em|vh|dvh|svh|%`) ou uma
 * chamada só de `var|calc|min|max|clamp|env` passa como veio. O resto lança
 * erro com o nome do `owner` (`"SplitLayout: stickyOffset"`).
 */
export function resolveCssLength(value: string, owner: string): string {
  if (TOKEN_PATTERN.test(value)) return `calc(var(--spacing) * ${value})`;
  if (LENGTH_PATTERN.test(value) || isSingleFunctionCall(value)) return value;
  throw new Error(
    `${owner}: valor inválido (${JSON.stringify(value)}). Use um número (token de espaçamento) ou um valor CSS como "4rem" ou "var(--header-h)".`,
  );
}
