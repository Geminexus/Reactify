import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { extractApi, highlightApi, normalizeDefault, writeApi } from "./build-api.mjs";

// Um pacote mínimo em `.cache` (fora do git): dentro do app, o TypeScript acha
// os tipos do React e do `class-variance-authority` subindo até o `node_modules`.
const fixtureDir = path.join(import.meta.dirname, "../.cache/build-api-fixture");

const widget = `
import type { ComponentProps, ReactNode } from "react";

/** Classes por parte. */
export type ClassNames<P extends string> = Partial<Record<P, string>>;

export const widgetParts = ["root", "header", "footer"] as const;
export type WidgetPart = (typeof widgetParts)[number];

const kitVariants = ["flat", "tonal"] as const;
/** Estilo da superfície. */
export type KitVariant = (typeof kitVariants)[number];

/** Tom de uma ação: citado só pela \`WidgetAction\`. */
export type WidgetTone = "calm" | "loud";

/** Uma ação do cartão. */
interface WidgetBase {
  id: string;
}

export interface WidgetAction extends WidgetBase {
  label: string;
  tone?: WidgetTone;
}

interface WidgetSlotProps {
  header: { title: string };
  empty: { query: string };
}

declare const labels: { next: string };

export interface WidgetProps extends ComponentProps<"div"> {
  /** Texto do cabeçalho. */
  heading: string;
  /** Estilo da superfície. Padrão: \`tonal\`. */
  variant?: "flat" | "tonal";
  /** Tom da caixa. */
  tone?: "calm" | "loud";
  /** Rótulo do avanço. */
  label?: string;
  /** Título do cartão. */
  title?: string;
  /** Formata o número. Padrão: \`formatCount\`, do \`locale\`. */
  format?: (value: number) => string;
  /** Busca inicial. Padrão: \`status\` \`"pago"\`. */
  query?: string;
  /** Etapa do pedido (literais únicos: o TS ordena a união pela criação do tipo). */
  stage?: "pedido-novo" | "pedido-pago" | "pedido-enviado" | "pedido-entregue";
  /** Avisa a troca do valor. */
  onValueChange?: (value: string) => void;
  /** Conteúdo trocável por parte. */
  slots?: { [K in keyof WidgetSlotProps]?: (props: WidgetSlotProps[K]) => ReactNode };
  /** Classes por parte. */
  classNames?: ClassNames<WidgetPart>;
  /** Estilo da caixa. */
  surface?: KitVariant;
  /** Rótulo por parte. */
  labels?: Partial<Record<WidgetPart, string>>;
  /** Ação do rodapé. */
  action?: WidgetAction;
  /** Conteúdo extra. */
  extra?: ReactNode;
}

/** Caixa de exemplo. */
export function Widget({ heading, tone = "calm", label = labels.next, title = "Novo", ...rest }: WidgetProps) {
  return <div {...rest}>{heading}{tone}{label}</div>;
}

/** Painel que reusa as partes do Widget, sem lista própria. */
export function Panel(props: { classNames?: ClassNames<WidgetPart> }) {
  return <div className={props.classNames?.root} />;
}

type PickerProps =
  | {
      /** Id do item. Padrão: \`String(item.id)\`. */
      getId?: (item: { id: number }) => string;
    }
  | {
      /** Id do item (o item não tem \`id\`). */
      getId: (item: { id: number }) => string;
    };

/**
 * Campo exportado que só o kit usa.
 *
 * @internal
 */
export function Secret({ label }: { label: string }) {
  return <span>{label}</span>;
}

/** Lista com overload de props. */
export function Picker(props: PickerProps) {
  return <ul>{String(props.getId)}</ul>;
}
`;

const box = `
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const boxVariants = cva("", { variants: { density: { compact: "", roomy: "" } } });

/** Caixa com variantes do cva. */
export function Box(props: ComponentProps<"div"> & VariantProps<typeof boxVariants>) {
  return <div className={boxVariants(props)} />;
}
`;

const hidden = `
/** Peça interna: o índice não a exporta. */
export function Hidden({ label }: { label: string }) {
  return <span>{label}</span>;
}
`;

let docs;
let types;

beforeAll(async () => {
  fs.rmSync(fixtureDir, { recursive: true, force: true });
  fs.mkdirSync(fixtureDir, { recursive: true });
  fs.writeFileSync(path.join(fixtureDir, "widget.tsx"), widget);
  fs.writeFileSync(path.join(fixtureDir, "box.tsx"), box);
  fs.writeFileSync(path.join(fixtureDir, "hidden.tsx"), hidden);
  fs.writeFileSync(
    path.join(fixtureDir, "index.ts"),
    'export * from "./widget";\nexport * from "./box";\n',
  );
  ({ docs, types } = await highlightApi(
    extractApi({
      files: ["widget.tsx", "box.tsx", "hidden.tsx"].map((file) => path.join(fixtureDir, file)),
      entries: [{ index: path.join(fixtureDir, "index.ts"), import: "@exemplo/kit", dir: "" }],
    }),
  ));
});

afterAll(() => {
  fs.rmSync(fixtureDir, { recursive: true, force: true });
});

function docOf(name) {
  const found = docs.find((item) => item.path === name);
  if (!found) throw new Error(`${name} não foi gerado`);
  return found.doc;
}

function propOf(component, name) {
  return docOf(component).props.find((prop) => prop.name === name);
}

describe("extractApi", () => {
  it("gera só o que o índice exporta, com o import dele", () => {
    expect(docs.map((item) => item.path)).toEqual(["Box", "Panel", "Picker", "Secret", "Widget"]);
    expect(docOf("Widget")).toMatchObject({
      name: "Widget",
      import: "@exemplo/kit",
      description: "Caixa de exemplo.",
    });
  });

  it("marca `internal: true` a peça exportada com `@internal` no TSDoc, e só ela", () => {
    expect(docOf("Secret")).toMatchObject({
      internal: true,
      description: "Campo exportado que só o kit usa.",
    });
    expect(docOf("Widget")).not.toHaveProperty("internal");
  });

  it("põe o on* em events e o tira de props", () => {
    const doc = docOf("Widget");
    expect(doc.events).toEqual([
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Avisa a troca do valor.",
      },
    ]);
    expect(doc.props.map((prop) => prop.name)).not.toContain("onValueChange");
  });

  it("deixa fora as props herdadas de ComponentProps<'div'> e diz de onde vêm", () => {
    const doc = docOf("Widget");
    const names = [...doc.props, ...doc.events].map((item) => item.name);
    expect(names).not.toContain("id");
    expect(names).not.toContain("onClick");
    expect(doc.inherits).toEqual(["react"]);
  });

  it("mantém a prop de variante do cva (VariantProps)", () => {
    const doc = docOf("Box");
    expect(doc.props.map((prop) => prop.name)).toEqual(["density"]);
    expect(doc.inherits).toEqual(["react"]);
  });

  it("lê o padrão do TSDoc, com aspas no literal de string", () => {
    expect(propOf("Widget", "variant")).toMatchObject({ default: '"tonal"', required: false });
    expect(propOf("Widget", "heading")).toMatchObject({ type: "string", required: true });
    expect(propOf("Widget", "heading").default).toBeUndefined();
  });

  it("põe aspas no padrão de string que o docgen acha", () => {
    expect(propOf("Widget", "tone").default).toBe('"calm"');
  });

  it("põe aspas no padrão de string sem literais no tipo (string livre)", () => {
    expect(propOf("Widget", "title").default).toBe('"Novo"');
  });

  it("não confunde identificador solto com string, nem quando a prop aceita string", () => {
    const accepts = { literals: new Set() };
    expect(normalizeDefault("defaultLabel", accepts)).toBeUndefined();
    expect(normalizeDefault('"defaultLabel"', accepts)).toBe('"defaultLabel"');
  });

  it("descarta o padrão que não é literal (expressão, identificador, prosa)", () => {
    expect(propOf("Widget", "label").default).toBeUndefined();
    expect(propOf("Widget", "format").default).toBeUndefined();
    expect(propOf("Widget", "query").default).toBeUndefined();
  });

  it("grava o tipo numa linha só, sem membro repetido", () => {
    expect(propOf("Widget", "stage").type).toBe(
      '"pedido-novo" | "pedido-pago" | "pedido-enviado" | "pedido-entregue"',
    );
    expect(propOf("Picker", "getId").type).toBe("(item: { id: number; }) => string");
  });

  it("no overload, fica a descrição da primeira declaração", () => {
    expect(propOf("Picker", "getId").description).toBe("Id do item. Padrão: `String(item.id)`.");
  });

  it("tira as partes do tipo de classNames, também quando a lista é de outra peça", () => {
    expect(docOf("Widget").parts).toEqual(["root", "header", "footer"]);
    expect(docOf("Panel").parts).toEqual(["root", "header", "footer"]);
    expect(docOf("Box").parts).toEqual([]);
  });

  it("tira os slots das chaves do tipo de slots", () => {
    expect(docOf("Widget").slots).toEqual(["header", "empty"]);
  });
});

// Os tokens de um trecho realçado, numa lista só (as linhas juntas).
function tokensOf(component, code) {
  const lines = docOf(component).highlight?.[code];
  if (!lines) throw new Error(`${component}: sem realce para ${code}`);
  return lines.flat();
}

const refsOf = (tokens) => tokens.filter((token) => token.ref).map((token) => token.ref);

function typeOf(name) {
  const found = types.find((item) => item.name === name);
  if (!found) throw new Error(`${name} não entrou no dicionário de tipos`);
  return found;
}

describe("tipos realçados e clicáveis", () => {
  it("o tipo do kit numa prop vira token com ref, com as cores dos dois temas", () => {
    expect(propOf("Widget", "surface").type).toBe("KitVariant");
    const tokens = tokensOf("Widget", "KitVariant");
    expect(tokens.map((token) => token.text).join("")).toBe("KitVariant");
    expect(tokens.find((token) => token.ref === "KitVariant")).toMatchObject({
      light: expect.stringMatching(/^#/),
      dark: expect.stringMatching(/^#/),
    });
  });

  it("o dicionário tem o tipo citado, com a união expandida", () => {
    const kitVariant = typeOf("KitVariant");
    expect(kitVariant).toMatchObject({
      import: "@exemplo/kit",
      description: "Estilo da superfície.",
    });
    expect(kitVariant.definition).toBe('type KitVariant = "flat" | "tonal";');
    expect(kitVariant.usedIn).toEqual([{ path: "Widget", members: ["surface"] }]);
  });

  it("no tipo composto, só o tipo do kit ganha ref (Partial, Record e string não)", () => {
    const type = "Partial<Record<WidgetPart, string>>";
    expect(propOf("Widget", "labels").type).toBe(type);
    expect(refsOf(tokensOf("Widget", type))).toEqual(["WidgetPart"]);
    expect(refsOf(tokensOf("Widget", "ClassNames<WidgetPart>"))).toEqual([
      "ClassNames",
      "WidgetPart",
    ]);
  });

  it("tipo de fora do kit não ganha ref, nem tipo do kit que o índice não exporta", () => {
    expect(refsOf(tokensOf("Widget", "ReactNode"))).toEqual([]);
    expect(types.map((item) => item.name)).not.toContain("WidgetSlotProps");
  });

  it("o tipo citado só por outro tipo também entra, com quem o cita", () => {
    expect(typeOf("WidgetTone")).toMatchObject({ usedIn: [], usedByTypes: ["WidgetAction"] });
    expect(refsOf(typeOf("WidgetAction").lines.flat())).toEqual(["WidgetBase", "WidgetTone"]);
  });

  it("o tipo interno que um tipo público cita entra marcado, sem import", () => {
    expect(typeOf("WidgetBase")).toMatchObject({ internal: true, usedByTypes: ["WidgetAction"] });
    expect(typeOf("WidgetBase")).not.toHaveProperty("import");
  });
});

describe("writeApi", () => {
  const outDir = path.join(fixtureDir, "out/api");

  it("troca a pasta inteira: some o que não existe mais e não sobra pasta de troca", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "Antigo.json"), "{}\n");
    writeApi(
      { docs: [{ path: "Widget", doc: { name: "Widget" } }], types: [{ name: "KitVariant" }] },
      [outDir],
    );
    expect(fs.readdirSync(outDir).sort()).toEqual(["Widget.json", "index.json", "types"]);
    expect(fs.readdirSync(path.join(outDir, "types"))).toEqual(["KitVariant.json"]);
    expect(fs.readdirSync(path.dirname(outDir))).toEqual(["api"]);
  });

  it("apaga a pasta de troca que uma execução interrompida deixou", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    fs.mkdirSync(`${outDir}.new-123`, { recursive: true });
    fs.mkdirSync(`${outDir}.old-456`, { recursive: true });
    writeApi({ docs: [], types: [] }, [outDir]);
    expect(fs.readdirSync(path.dirname(outDir))).toEqual(["api"]);
  });
});
