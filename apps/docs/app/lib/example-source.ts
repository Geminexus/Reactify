import { stripRegionMarkers } from "./code-region";

// O kit que o leitor copia: a raiz e os primitivos, os dois pontos do
// `exports` que um exemplo usa. Outro subcaminho é interno ao site.
const kitImports = new Set(["@geminexus/reactify", "@geminexus/reactify/primitives"]);

// `import … from "x"`, `import "x"`, `export … from "x"` e `import("x")`.
const SPECIFIERS = [
  /\b(?:import|export)\s[^"'`;]*?\bfrom\s*["']([^"']+)["']/g,
  /\bimport\s*["']([^"']+)["']/g,
  /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
];

function check(specifier: string): void {
  if (specifier.includes("packages/")) {
    throw new Error(
      `exampleSource: o exemplo importa "${specifier}", de dentro de packages/. Importe o kit pelo nome público ("@geminexus/reactify").`,
    );
  }
  if (specifier.startsWith(".")) {
    if (!specifier.startsWith("./") || specifier.split("/").includes("..")) {
      throw new Error(
        `exampleSource: o exemplo importa "${specifier}", fora da pasta dele. Copie o que ele precisa (dados, peças) para a pasta do exemplo, ou importe de um pacote npm.`,
      );
    }
    return;
  }
  if (specifier.startsWith("@geminexus/reactify") && !kitImports.has(specifier)) {
    throw new Error(
      `exampleSource: o exemplo importa "${specifier}". O código copiado importa o kit de "@geminexus/reactify" (ou "@geminexus/reactify/primitives").`,
    );
  }
}

/**
 * Fonte `?raw` de um exemplo para mostrar e copiar: o código como o leitor o
 * cola no app. Tira o `export default` do embrulho (a função fica, sem a
 * exportação que só o site usa) e lança quando um import não funcionaria
 * fora do site: caminho relativo que sai da pasta do exemplo, caminho para
 * `packages/` ou subcaminho interno do kit. Com `entry: false` (os outros
 * arquivos do exemplo), confere os imports e mantém o `export default`.
 *
 * @example
 * import source from "../../examples/button/acoes-do-pedido.example.tsx?raw";
 * const code = exampleSource(source);
 */
export function exampleSource(marked: string, { entry = true }: { entry?: boolean } = {}): string {
  // As marcações de região (os trechos do texto corrido) não vão para quem copia.
  const raw = stripRegionMarkers(marked);
  for (const pattern of SPECIFIERS) {
    for (const match of raw.matchAll(pattern)) check(match[1]);
  }
  // Os outros arquivos (dados, peças) mantêm a exportação que o exemplo importa.
  if (!entry) return raw.trim();
  return raw
    .replace(/^export\s+default\s+[A-Za-z_$][\w$]*[ \t]*;?[ \t]*(?:\r?\n|$)/gm, "")
    .replace(/^export\s+default\s+(?=(?:async\s+)?function\b|class\b)/gm, "")
    .trim();
}
