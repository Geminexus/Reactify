import { describe, expect, it } from "vitest";

// Import estático: carregar o kit pela raiz conta na coleta do arquivo, não no
// tempo do teste.
import * as root from "./index";

/**
 * Cobertura da guarda de contrato: toda peça do kit tem o seu
 * `<arquivo>.contract.test.tsx` (com `describePieceContract` ou
 * `describeFieldContract`). As peças são toda exportação `*Parts` da raiz, mais
 * as de layout sem partes (`Row`, `Col`, `Container` e `Stack`). Só lê nomes e
 * o texto dos arquivos de contrato: nada é desenhado aqui.
 */

// Os arquivos de contrato, pelo nome (a chave é o caminho; nada é importado).
const contractPaths = Object.keys(import.meta.glob("./components/**/*.contract.test.tsx"));
// O texto de cada contrato, para a checagem das subpeças declaradas.
const contractSources = import.meta.glob<string>("./components/**/*.contract.test.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** As peças sem `*Parts` (layout sem partes), que entram na guarda só pela raiz. */
const layoutPieces = ["Row", "Col", "Container", "Stack"] as const;

/**
 * Peças cujo contrato não está no arquivo do nome em kebab: o arquivo que as
 * cobre. A moldura dos campos (`fieldParts`) vive em `field-frame`; `Col` e
 * `Container` são cobertos no contrato do `Row`.
 */
const contractFileOf: Record<string, string> = {
  field: "field-frame",
  col: "row",
  container: "row",
};

/**
 * Subpeças declaradas (`subpieceSlots`) sem contrato próprio, com o porquê. O
 * prefixo de uma subpeça tira da guarda tudo o que começa por ele: sem contrato
 * do outro lado, nada o confere. Subpeça nova entra aqui só se for primitivo
 * sem peça do kit em volta.
 */
const subpiecesWithoutContract: Record<string, string> = {
  // A tecla do atalho na paleta: o `Kbd` do shadcn, sem partes nem estado.
  kbd: "primitivo vendorizado",
  // A caixa de seleção da linha e o seletor de linhas por página da `DataTable`
  // são os primitivos `Checkbox` e `Select`, sem peça do kit em volta.
  // Se a peça passar a desenhar o `SelectField` ou o `CheckboxField` (peças com
  // contrato), tire a declaração daqui: a guarda volta a conferir a subpeça.
  checkbox: "primitivo",
  select: "primitivo",
  // O botão de cada opção do `RadioField` é o `RadioGroupItem` do primitivo.
  "radio-group": "primitivo",
  // O calendário do `DateField` é o `Calendar` do primitivo, cujo CSS lê o
  // `data-slot` dele.
  calendar: "primitivo",
  // O menu dos níveis escondidos do `Breadcrumbs` é o `DropdownMenu` do primitivo.
  "dropdown-menu": "primitivo",
  // A `Chat` compõe os primitivos de conversa (a lista que rola, a mensagem, o
  // balão, a marca, o anexo) e o campo com botões: o CSS deles lê o `data-slot`
  // de cada um (`group-has-data-[slot=message-footer]`, `*:data-[slot=bubble-content]`).
  "message-scroller": "primitivo",
  message: "primitivo",
  bubble: "primitivo",
  marker: "primitivo",
  attachment: "primitivo",
  "input-group": "primitivo",
};

function kebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function basename(filePath: string): string {
  return filePath.slice(filePath.lastIndexOf("/") + 1).replace(/\.contract\.test\.tsx$/, "");
}

/** Os nomes em kebab das peças: `navListParts` vira `nav-list`; `Container` vira `container`. */
function pieceNames(): string[] {
  const fromParts = Object.keys(root)
    .filter((name) => /^[a-z]\w*Parts$/.test(name))
    .map((name) => kebab(name.slice(0, -"Parts".length)));
  return [...new Set([...fromParts, ...layoutPieces.map(kebab)])].sort();
}

/** Os valores literais de uma chave de array (`subpieceSlots: ["a", "b"]`) no texto. */
function literalArray(source: string, key: string): string[] {
  const values: string[] = [];
  for (const match of source.matchAll(new RegExp(`${key}:\\s*\\[([^\\]]*)\\]`, "g"))) {
    values.push(...[...(match[1] ?? "").matchAll(/"([^"]+)"/g)].map((item) => item[1] ?? ""));
  }
  return values;
}

describe("cobertura da guarda de contrato", () => {
  it("toda peça da raiz tem o seu arquivo de contrato", () => {
    const files = new Set(contractPaths.map(basename));
    // Sanidade: a raiz exporta dezenas de `*Parts` (a lista vazia aprovaria tudo).
    expect(pieceNames().length).toBeGreaterThan(40);
    const missing = pieceNames().filter((piece) => !files.has(contractFileOf[piece] ?? piece));
    expect(
      missing,
      `peças sem <peça>.contract.test.tsx (crie o contrato com describePieceContract, ou mapeie em contractFileOf): ${missing.join(", ")}`,
    ).toEqual([]);
  });

  it("toda subpeça declarada tem contrato próprio (ou está na lista dos primitivos)", () => {
    const sources = Object.values(contractSources);
    const slots = new Set(
      sources.flatMap((source) => [...source.matchAll(/\bslot:\s*"([^"]+)"/g)].map((m) => m[1])),
    );
    const orphans = Object.entries(contractSources).flatMap(([file, source]) =>
      literalArray(source, "subpieceSlots")
        .filter((slot) => !slots.has(slot) && !(slot in subpiecesWithoutContract))
        .map((slot) => `${basename(file)}: "${slot}"`),
    );
    expect(
      orphans,
      `subpeças sem contrato: ${orphans.join(", ")}. O prefixo esconde o que começa por ele; declare só subpeça com guarda própria`,
    ).toEqual([]);
  });

  it("todo internalSlots diz o porquê num comentário", () => {
    const silent = Object.entries(contractSources).flatMap(([file, source]) =>
      [...source.matchAll(/([^\n]*)\n\s*internalSlots:\s*\[([^\]]*)\]/g)]
        .filter(
          ([, previous = "", items = ""]) => !/^\s*\/\//.test(previous) && !items.includes("//"),
        )
        .map(() => basename(file)),
    );
    expect(
      silent,
      `internalSlots sem comentário (a moldura interna diz por que não é parte): ${silent.join(", ")}`,
    ).toEqual([]);
  });
});
