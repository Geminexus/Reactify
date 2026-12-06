import { compareText } from "@geminexus/reactify/helpers";

// O guia do agente (V23b): "quero X → use Y", gerado das páginas de
// componente do site. Vai no `guia-do-agente.md` do site (citado no
// `llms.txt`) e, pelo `make docs:agent-guide`, no `AGENTS.md` do pacote, entre
// os marcadores; o `build:e2e` reprova o `AGENTS.md` fora de sincronia.

/** Uma peça do guia: uma linha da tabela e, com `usage`, o exemplo mínimo. */
export interface AgentGuideEntry {
  /** A peça (ou o membro de uma página). */
  name: string;
  /** O `summary` da página (do membro, a frase dele); link Markdown vira só o texto. */
  purpose: string;
  /** O módulo do import (`ApiDoc.import`). */
  from: string;
  /** O código do Uso no estado inicial (o mesmo do playground); vazio no membro. */
  usage: string;
}

// O guia é texto em pt-BR, como o `AGENTS.md` do pacote: a ordem da tabela
// segue o mesmo idioma.
const LOCALE = "pt-BR";

// `[texto](/caminho)` vira `texto`: o guia é lido fora do site, onde o
// endereço relativo não leva a lugar nenhum.
function withoutLinks(text: string): string {
  return text.replace(/\[([^\]]*)\]\([^)\s]*\)/g, "$1");
}

// Uma célula numa linha só, com a barra escapada (a do GFM).
function cell(text: string): string {
  return text
    .replace(/\s*\n\s*/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

// O import do exemplo: a peça e as outras peças do guia que o código usa
// (`<AppBar` dentro do `AppShell`), um import por módulo. O que não é peça
// do guia (`<Marca />`, do app) fica de fora.
function importLines(entry: AgentGuideEntry, entries: readonly AgentGuideEntry[]): string[] {
  const used = entries.filter(
    (other) => other.name === entry.name || new RegExp(`<${other.name}[\\s/>]`).test(entry.usage),
  );
  const byModule = new Map<string, string[]>();
  for (const other of used)
    byModule.set(other.from, [...(byModule.get(other.from) ?? []), other.name]);
  return [...byModule].map(([from, names]) => `import { ${names.join(", ")} } from "${from}";`);
}

/**
 * O guia do agente em Markdown, sem link (vale fora do site): a tabela
 * (peça, para quê, import), em ordem de nome, e o exemplo mínimo de cada peça
 * com uso, com a linha do import. O título é `##`: no `AGENTS.md` do pacote
 * ele é a seção "Qual componente usar para quê".
 *
 * @example
 * agentGuide([{ name: "Button", purpose: "Ação clicável.", from: "@geminexus/reactify", usage: "<Button>Salvar</Button>" }])
 */
export function agentGuide(entries: readonly AgentGuideEntry[]): string {
  const sorted = [...entries].sort((a, b) => compareText(a.name, b.name, LOCALE));
  const blocks = [
    "## Qual componente usar para quê",
    "Cada linha é uma peça com página no site: o que ela resolve e de onde importar. Abaixo da tabela, o exemplo mínimo de cada uma (o código do Uso da página).",
    [
      "| Peça | Para quê | Import |",
      "| --- | --- | --- |",
      ...sorted.map(
        (entry) =>
          `| \`${entry.name}\` | ${cell(withoutLinks(entry.purpose))} | \`${entry.from}\` |`,
      ),
    ].join("\n"),
    "### Exemplo mínimo por peça",
  ];
  for (const entry of sorted) {
    const usage = entry.usage.trim();
    if (!usage) continue;
    blocks.push(
      `#### ${entry.name}`,
      ["```tsx", ...importLines(entry, sorted), "", usage, "```"].join("\n"),
    );
  }
  return `${blocks.join("\n\n")}\n`;
}
