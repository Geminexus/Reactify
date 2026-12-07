// Funções puras do sync da cópia do shadcn (`scripts/primitives.mjs`): ler a
// saída da CLI, reescrever os imports para o pacote, o hash que o registro
// guarda, se uma mudança é visual e o projeto de rascunho onde a CLI roda.
//
// Nada aqui toca disco nem rede: o `primitives.mjs` faz a parte de efeito e os
// testes (`primitives-lib.test.mjs`) rodam sem rede.
import { createHash } from "node:crypto";

// Cabeçalho de um arquivo na saída de `shadcn add --dry-run --view`:
// `├ src/components/ui/card.tsx (create) 103 lines`.
const FILE_HEADER = /^├ (\S+) \([^)]*\) (\d+) lines?\s*$/;
const CONTENT_PREFIX = "│ │";

/**
 * Os arquivos que a CLI mostraria, a partir da saída de
 * `shadcn add <x> --dry-run --view <caminho>`: um `{ path, content }` por
 * bloco. A contagem de linhas do cabeçalho é conferida: bloco cortado lança
 * erro, para nunca gravar uma cópia truncada.
 *
 * @param {string} output a saída da CLI.
 * @returns {{ path: string, content: string }[]}
 */
export function parseDryRunView(output) {
  const lines = output.split("\n");
  const files = [];
  for (let index = 0; index < lines.length; index++) {
    const header = FILE_HEADER.exec(lines[index]);
    if (!header) continue;
    const [, path, declared] = header;
    const content = [];
    // Pula a borda de cima (`│ ┌───`) e lê até a de baixo (`│ └───`).
    for (index += 2; index < lines.length && lines[index].startsWith(CONTENT_PREFIX); index++) {
      content.push(lines[index].slice(CONTENT_PREFIX.length + 1));
    }
    if (content.length !== Number(declared)) {
      throw new Error(`${path}: esperava ${declared} linhas, vieram ${content.length}`);
    }
    files.push({ path, content: `${content.join("\n")}\n` });
  }
  if (files.length === 0) throw new Error("sem arquivo na saída da CLI do shadcn");
  return files;
}

// O especificador de `from "x"`, de `import "x"` e de `export … from "x"`.
const SPECIFIER = /(\bfrom\s+|\bimport\s+)(["'])([^"']+)\2/g;

/**
 * Os imports da cópia trocados pelos do pacote, que a cópia mora em
 * `src/vendor/shadcn/`: o `cn` vem do kit, e outro primitivo aponta para a
 * nossa camada (`src/primitives/`), para os ajustes do kit valerem também
 * dentro de outros primitivos. Pacote npm passa sem mudança; outro alias
 * `@/…` lança erro com o item e o import.
 *
 * @param {string} source o arquivo como a CLI o entrega.
 * @param {string} item o nome do item (para a mensagem de erro).
 */
export function rewriteImports(source, item) {
  return source.replace(SPECIFIER, (match, keyword, quote, specifier) => {
    if (specifier === "cn") return `${keyword}${quote}../../lib/utils${quote}`;
    if (specifier.startsWith("@/components/ui/")) {
      const name = specifier.slice("@/components/ui/".length);
      return `${keyword}${quote}../../primitives/${name}${quote}`;
    }
    if (specifier.startsWith("@/")) throw new Error(`import sem mapa em ${item}: ${specifier}`);
    return match;
  });
}

/**
 * O hash que o registro guarda de cada cópia: `sha256-<hex>` do conteúdo como
 * está no disco.
 *
 * @param {string} content
 */
export function hashContent(content) {
  return `sha256-${createHash("sha256").update(content, "utf8").digest("hex")}`;
}

// Linha de import ou reexportação: o caminho com hífen não é classe.
const IMPORT_LINE = /^\s*(import\b|export\b.*\bfrom\b|\}\s*from\b)/;
const CLASS_CALL = /className|\bcn\(|\bcva\(/;
const STRING_LITERAL = /"([^"]*)"|'([^']*)'|`([^`]*)`/g;
// Token de cara Tailwind: tem hífen ou variante (`rounded-md`, `size-4`,
// `data-[open]:flex`, `bg-black/10`), sem ser caminho nem endereço.
const CLASS_TOKEN = /^[!-]?[a-z[@*][^\s"'`]*$/;

function looksLikeClass(token) {
  if (!/[-:]/.test(token)) return false;
  if (token.startsWith("@") || token.startsWith(".") || token.includes("://")) return false;
  return CLASS_TOKEN.test(token);
}

function isVisualLine(line) {
  if (IMPORT_LINE.test(line)) return false;
  if (CLASS_CALL.test(line)) return true;
  for (const match of line.matchAll(STRING_LITERAL)) {
    const text = match[1] ?? match[2] ?? match[3] ?? "";
    if (text.split(/\s+/).some(looksLikeClass)) return true;
  }
  return false;
}

/** As linhas que mudaram, comparadas como multiconjunto (ordem não conta). */
function changedLines(before, after) {
  const count = new Map();
  for (const line of before.split("\n")) count.set(line, (count.get(line) ?? 0) + 1);
  for (const line of after.split("\n")) count.set(line, (count.get(line) ?? 0) - 1);
  return [...count].filter(([, balance]) => balance !== 0).map(([line]) => line);
}

/**
 * O tipo de uma mudança entre duas versões da cópia: `none`, `visual` (alguma
 * linha mudada toca classe: `className`, `cn(`, `cva(` ou string com token de
 * cara Tailwind) ou `structure`. Na dúvida, `visual`: mudança visual do
 * shadcn pede o sim do dono antes de entrar.
 *
 * @param {string} before
 * @param {string} after
 * @returns {"none" | "visual" | "structure"}
 */
export function classifyChange(before, after) {
  const changed = changedLines(before, after);
  if (changed.length === 0) return "none";
  return changed.some(isVisualLine) ? "visual" : "structure";
}

/**
 * O projeto de rascunho onde a CLI roda: a configuração do shadcn sai do
 * `components.json` do pacote (`style`, `iconLibrary`, `baseColor`), com
 * aliases que resolvem (os do pacote apontam para o nome publicado e a CLI
 * não os acha). Caminho relativo → conteúdo.
 *
 * @param {{ style: string, iconLibrary?: string, rtl?: boolean,
 *   tailwind?: { baseColor?: string, cssVariables?: boolean } }} componentsJson
 * @returns {Record<string, string>}
 */
export function scratchProject(componentsJson) {
  const css = "src/styles/app.css";
  const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
  return {
    "package.json": json({ name: "reactify-shadcn-scratch", private: true, type: "module" }),
    "tsconfig.json": json({ compilerOptions: { baseUrl: ".", paths: { "@/*": ["./src/*"] } } }),
    [css]: '@import "tailwindcss";\n',
    "components.json": json({
      $schema: "https://ui.shadcn.com/schema.json",
      style: componentsJson.style,
      rsc: false,
      tsx: true,
      tailwind: {
        config: "",
        css,
        baseColor: componentsJson.tailwind?.baseColor ?? "neutral",
        cssVariables: componentsJson.tailwind?.cssVariables ?? true,
        prefix: "",
      },
      iconLibrary: componentsJson.iconLibrary ?? "lucide",
      rtl: componentsJson.rtl ?? false,
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
    }),
  };
}
