import { compareText } from "@geminexus/reactify/helpers";

import { apiDefaults, type ApiDoc } from "../api/api-doc";
import { firstSentence } from "../api/first-sentence";
import type { ComponentDoc } from "../doc/define";
import { initialValues, usageJsx } from "../page/usage-values";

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

// A raiz do kit: o import dos `agent.extras` (o build confere que o nome sai dela).
const KIT = "@geminexus/reactify";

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
  // `<AppBar` (componente), `toast.success(` e `confirm(` (função), `new
  // FormSubmitError(` (classe).
  const used = entries.filter(
    (other) =>
      other.name === entry.name ||
      new RegExp(`<${other.name}[\\s/>]|\\b${other.name}\\s*[.(]`).test(entry.usage),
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
    "Cada linha é uma peça do kit: o que ela resolve e de onde importar. Abaixo da tabela, o exemplo mínimo de cada uma. Nos exemplos, o que não vem do import (`acoesDoPedido`, `<Marca />`, os ícones) é do app: o formato dos dados está nas seções abaixo, e ícone é qualquer `ReactNode`.",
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

/** O que o guia lê de uma página de componente. */
export type GuideDoc = Pick<ComponentDoc, "name" | "slug" | "summary" | "agent"> & {
  usage: Omit<ComponentDoc["usage"], "component">;
  members?: readonly Pick<NonNullable<ComponentDoc["members"]>[number], "name" | "text">[];
};

/** O que o guia lê da API de uma peça. */
export type GuideApi = Pick<ApiDoc, "name" | "description" | "import" | "internal"> & {
  props: readonly Pick<ApiDoc["props"][number], "name" | "required" | "default">[];
};

// As props obrigatórias que o código não escreve: o atributo na abertura da
// tag da peça (fora das chaves e das aspas) ou, para `children`, o conteúdo
// entre as tags. Código sem a tag (um `toast()`) não é conferido.
function missingRequired(code: string, api: GuideApi): string[] {
  const start = code.indexOf(`<${api.name}`);
  if (start === -1) return [];
  let depth = 0;
  let quote = "";
  let opening = "";
  let end = code.length;
  for (let index = start + api.name.length + 1; index < code.length; index++) {
    const char = code[index];
    if (quote) {
      if (char === quote) quote = "";
      continue;
    }
    if (char === "{") depth++;
    else if (char === "}") depth--;
    else if (depth === 0 && (char === '"' || char === "'")) quote = char;
    else if (depth === 0 && char === ">") {
      end = index;
      break;
    } else if (depth === 0) opening += char;
  }
  const written = new Set(opening.match(/[A-Za-z][\w-]*(?==|\s|\/|$)/g) ?? []);
  if (code[end - 1] !== "/" && code.includes(`</${api.name}>`)) written.add("children");
  return api.props
    .filter((prop) => prop.required && !written.has(prop.name))
    .map((prop) => prop.name);
}

/**
 * As peças do guia, das páginas de componente: a peça da página, com o Uso
 * no estado inicial (o mesmo código do playground) ou o `agent.usage` dela;
 * cada membro, só com a frase; e os `agent.extras` (funções e classes sem
 * página, como o `toast`). A peça principal de página com membros leva a 1ª
 * frase do TSDoc (a frase da página fala da família). Peça interna fica de
 * fora; nome repetido fica com o primeiro. Lança quando a peça não tem
 * `ApiDoc` ou quando o código do exemplo não escreve uma prop obrigatória:
 * o agente copia esse código, e ele tem de compilar.
 */
export function agentGuideEntries(
  docs: readonly GuideDoc[],
  apiOf: (name: string) => GuideApi | undefined,
): AgentGuideEntry[] {
  const requireApi = (name: string, slug: string) => {
    const api = apiOf(name);
    if (!api) {
      throw new Error(
        `guia do agente: a peça ${name} (content/pt-BR/componentes/${slug}.doc.tsx) não tem ApiDoc; exporte-a pela raiz do kit ou corrija o nome.`,
      );
    }
    return api;
  };
  const pages: AgentGuideEntry[] = [];
  const members: AgentGuideEntry[] = [];
  const extras: AgentGuideEntry[] = [];
  for (const doc of docs) {
    const api = requireApi(doc.name, doc.slug);
    if (!api.internal) {
      const defaults = apiDefaults(api as ApiDoc);
      const own = doc.agent?.usage;
      const usage =
        own === false
          ? ""
          : (own ??
            usageJsx(doc.name, doc.usage, initialValues(doc.usage.controls, defaults), defaults));
      const missing = missingRequired(usage, api);
      if (missing.length > 0) {
        throw new Error(
          `guia do agente: o Uso de ${doc.name} (content/pt-BR/componentes/${doc.slug}.doc.tsx) não escreve ${missing.map((name) => `\`${name}\``).join(", ")}, ${missing.length > 1 ? "obrigatórias: ponha-as" : "obrigatória: ponha-a"} em \`usage.codeProps\` (ou o código inteiro em \`agent.usage\`).`,
        );
      }
      const family = (doc.members ?? []).length > 0;
      pages.push({
        name: doc.name,
        purpose: family ? firstSentence(api.description) : doc.summary,
        from: api.import,
        usage,
      });
    }
    for (const member of doc.members ?? []) {
      const memberApi = requireApi(member.name, doc.slug);
      if (memberApi.internal) continue;
      members.push({
        name: member.name,
        purpose: firstSentence(member.text),
        from: memberApi.import,
        usage: "",
      });
    }
    for (const extra of doc.agent?.extras ?? []) {
      extras.push({ name: extra.name, purpose: extra.text, from: KIT, usage: extra.usage });
    }
  }
  const byName = new Map<string, AgentGuideEntry>();
  for (const entry of [...pages, ...members, ...extras]) {
    if (!byName.has(entry.name)) byName.set(entry.name, entry);
  }
  return [...byName.values()];
}
