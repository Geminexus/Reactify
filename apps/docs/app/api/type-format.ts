// O tipo de uma prop como o TS escreve, em duas etapas: `cleanType` no
// gerador (`scripts/build-api.mjs`, que importa este arquivo pelo Node) grava
// o tipo numa linha só no JSON; `breakUnion` quebra a união longa só na
// tabela do site. Sem dependência: roda no Node e no navegador.

/** Largura a partir da qual a união quebra em linhas na tabela. */
const unionWidth = 40;

/**
 * Divide no `|` de primeiro nível (fora de parênteses, colchetes, chaves,
 * sinais de tipo e aspas). O `>` de `=>` não fecha nada.
 */
export function splitTopLevel(type: string): string[] {
  const members: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let index = 0; index < type.length; index += 1) {
    const char = type[index];
    if (quote) {
      if (char === quote && type[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("([{<".includes(char)) depth += 1;
    else if (")]}".includes(char) || (char === ">" && type[index - 1] !== "=")) depth -= 1;
    else if (char === "|" && depth === 0) {
      members.push(type.slice(start, index).trim());
      start = index + 1;
    }
  }
  members.push(type.slice(start).trim());
  return members.filter(Boolean);
}

// Tira os parênteses que envolvem o tipo inteiro: `(() => void)` vira `() => void`.
function unwrap(type: string): string {
  if (!type.startsWith("(") || !type.endsWith(")")) return type;
  let depth = 0;
  for (let index = 0; index < type.length; index += 1) {
    if (type[index] === "(") depth += 1;
    else if (type[index] === ")") depth -= 1;
    if (depth === 0 && index < type.length - 1) return type;
  }
  return type.slice(1, -1).trim();
}

/**
 * O tipo numa linha, sem o `undefined` da prop opcional, sem os parênteses
 * que envolvem um membro sozinho e sem membro repetido (overload de props).
 */
export function cleanType(raw: string): string {
  const members = [
    ...new Set(
      splitTopLevel(raw)
        .filter((member) => member !== "undefined")
        .map(unwrap),
    ),
  ];
  if (members.length === 1) return members[0];
  return members.map((member) => (member.includes("=>") ? `(${member})` : member)).join(" | ");
}

/** A união que passa de `unionWidth` quebra em linhas que começam por `| `. */
export function breakUnion(type: string): string {
  const members = splitTopLevel(type);
  if (members.length === 1 || type.length <= unionWidth) return type;
  const lines: string[] = [];
  let line = "";
  for (const member of members) {
    const next = line === "" ? member : `${line} | ${member}`;
    if (line !== "" && next.length > unionWidth) {
      lines.push(line);
      line = member;
    } else {
      line = next;
    }
  }
  lines.push(line);
  return lines.join("\n| ");
}
