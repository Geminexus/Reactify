import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  apiSourceFiles,
  extractApi,
  highlightApi,
  normalizeDefault,
  themes,
  writeApi,
} from "./build-api.mjs";

// Um pacote mínimo em `.cache` (fora do git): dentro do app, o TypeScript acha
// os tipos do React e do `class-variance-authority` subindo até o `node_modules`.
const fixtureDir = path.join(import.meta.dirname, "../.cache/build-api-fixture");

const widget = `
import type { ComponentProps, ReactNode, Ref } from "react";
import type { Span } from "./form";
import type { Span as ExtraSpan } from "./extra/form";

/** Um campo do cartão. */
export interface WidgetField {
  /** Colunas do campo (não é a WidgetTone). */
  span?: Span;
}

/** Um campo extra: o \`Span\` de outro \`form.ts\`. */
export interface WidgetExtra {
  span?: ExtraSpan;
}

const sizesFirst = ["sm", "md"] as const;
/** Tamanho, na ordem do autor. */
export type WidgetSize = "lg" | "sm" | "md";

/** A saída de um esquema (condicional, como o \`output<S>\` do zod). */
export type Output<S> = S extends { out: infer O } ? O : never;

/** O acesso de fora (como o \`FormBuilderHandle\`). */
export interface WidgetHandle<T> {
  values(): T;
}

/** Escolha com parâmetro de tipo. */
export function Chooser<V extends string>(props: {
  value?: WidgetSize | V | null;
  pick?: ((item: V) => WidgetSize) | keyof V;
  handle?: Ref<WidgetHandle<Output<V>>>;
}) {
  return <span>{String(props.value)}{sizesFirst[0]}</span>;
}

/** Humor interno: o índice não o exporta. */
type WidgetMood = "calm" | "busy";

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
  /** Campo do formulário. */
  field?: WidgetField;
  /** Tamanho, pelo rótulo da ação. */
  size?: WidgetAction["label"];
  /** Carrega um valor. */
  load?(value: string): Promise<number>;
  /** Termina (pode esperar). */
  onDone?: () => void | Promise<unknown>;
  /** Humor da caixa. */
  mood?: WidgetMood;
  /** Tamanho, ou \`null\` para limpar. */
  scale?: WidgetSize | null;
  /** Campo extra. */
  extraField?: WidgetExtra;
  /** Quando esconder (como o \`hide\` de toda peça do kit). */
  hide?: HideValue;
}

/** Quando esconder, por breakpoint (como o \`HideValue\` do kit). */
export type HideValue = boolean | "md" | { base?: boolean; md?: boolean };

/** Caixa de exemplo. */
export function Widget({ heading, tone = "calm", label = labels.next, title = "Novo", ...rest }: WidgetProps) {
  return <div {...rest}>{heading}{tone}{label}</div>;
}

/** Painel que reusa as partes do Widget, sem lista própria. */
export function Panel(props: { classNames?: ClassNames<WidgetPart> }) {
  return <div className={props.classNames?.root} />;
}

/** Os \`data-*\` do Widget. */
export const widgetStates = [
  { part: "root", attr: "data-loading", when: "Carregando (\`loading\`)." },
  {
    part: ["header", "footer"],
    attr: "data-tone",
    values: ["calm", "loud"],
    when: "O tom em uso.",
  },
] as const satisfies readonly { part: unknown; attr: string; when: string }[];

/** As props do Widget que aceitam valor por breakpoint. */
export const widgetResponsiveProps = ["variant", "tone"] as const;

/** Widget largo: da família do Widget, herda os estados dele. */
export function WideWidget(props: { classNames?: ClassNames<WidgetPart> }) {
  return <div className={props.classNames?.header} />;
}

/**
 * Outro widget, sem todas as partes do Widget (como o \`ToastCard\` não é um
 * \`Card\`): não herda os estados, mesmo cobrindo as partes que eles citam.
 */
export function OtherWidget(props: {
  classNames?: ClassNames<"header" | "footer">;
  /** Um \`hide\` só booleano: o nome sozinho não faz a prop aceitar breakpoint. */
  hide?: boolean;
}) {
  return <div className={props.classNames?.header} />;
}

/** As partes do Note: só a raiz, lista vazia. */
export const noteParts = [] as const;

/** Os \`data-*\` do Note. */
export const noteStates = [{ part: "root", attr: "data-size", when: "O tamanho." }] as const;

/** Peça só de raiz, com estados próprios. */
export function Note(props: { label?: string }) {
  return <p>{props.label}</p>;
}

/** Só o nome lembra o Note: a lista de partes vazia não diz quem é da família. */
export function SideNote(props: { label?: string }) {
  return <p>{props.label}</p>;
}

type PickerProps =
  | {
      /** Id do item. Padrão: \`String(item.id)\`. */
      getId?: (item: { id: number }) => string;
      limit?: never;
      /** Faixa de itens. */
      range?: false;
    }
  | {
      /** Id do item (o item não tem \`id\`). */
      getId: (item: { id: number }) => string;
      /** Quantos itens. */
      limit?: number;
      range: true;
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

declare function useKitDefaults<P>(key: string, props: P): P;

/** Barra com padrões lidos pelo \`useKitDefaults\` (como a \`SaveBar\`). */
export function Kitted(allProps: {
  /** Onde a barra fica. */
  placement?: "bottom" | "top";
  /** Quantas linhas. */
  rows?: number;
  /** Rótulo do botão. */
  label?: string;
}) {
  const { placement = "bottom", rows = 2, label } = useKitDefaults("Kitted", allProps);
  const other = { tone: "loud" };
  return <span>{placement}{rows}{label}{other.tone}</span>;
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

// Um provider em `lib/`, fora de `components/`: o nome é tipo e função ao
// mesmo tempo, como o `KitDefaults` do kit.
const provider = `
import type { ReactNode } from "react";

/** Os padrões da subárvore. */
export type Defaults = { tone?: "calm" | "loud" };

/** Padrões de props para uma subárvore. */
export function Defaults({ value, children }: { value: Defaults; children: ReactNode }) {
  return <div data-tone={value.tone}>{children}</div>;
}

/** O tipo homônimo de uma peça sem TSDoc. */
export type Bare = { label?: string };

export function Bare({ value }: { value: Bare }) {
  return <span>{value.label}</span>;
}

/** A fronteira do kit com o app. */
export function Provider({ locale = "pt-BR", children }: {
  /** Locale da formatação. */
  locale?: string;
  children: ReactNode;
}) {
  return <div lang={locale}>{children}</div>;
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
  fs.mkdirSync(path.join(fixtureDir, "lib"), { recursive: true });
  fs.writeFileSync(path.join(fixtureDir, "lib/provider.tsx"), provider);
  // Dois `Span` exportados de arquivos diferentes; só o da grade sai pelo índice.
  fs.writeFileSync(path.join(fixtureDir, "form.ts"), "export type Span = 1 | 2;\n");
  // Um terceiro `Span`, num arquivo de mesmo nome em outra pasta.
  fs.mkdirSync(path.join(fixtureDir, "extra"), { recursive: true });
  fs.writeFileSync(path.join(fixtureDir, "extra/form.ts"), "export type Span = 3;\n");
  fs.writeFileSync(
    path.join(fixtureDir, "grid.ts"),
    '/** Colunas da grade. */\nexport type Span = 1 | 2 | "auto";\n',
  );
  fs.writeFileSync(
    path.join(fixtureDir, "index.ts"),
    'export * from "./widget";\nexport * from "./box";\nexport * from "./grid";\nexport * from "./lib/provider";\n',
  );
  ({ docs, types } = await highlightApi(
    extractApi({
      files: ["widget.tsx", "box.tsx", "hidden.tsx", "lib/provider.tsx"].map((file) =>
        path.join(fixtureDir, file),
      ),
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
    expect(docs.map((item) => item.path)).toEqual([
      "Bare",
      "Box",
      "Chooser",
      "Defaults",
      "Kitted",
      "Note",
      "OtherWidget",
      "Panel",
      "Picker",
      "Provider",
      "Secret",
      "SideNote",
      "WideWidget",
      "Widget",
    ]);
    expect(docOf("Widget")).toMatchObject({
      name: "Widget",
      import: "@exemplo/kit",
      description: "Caixa de exemplo.",
    });
  });

  it("gera a peça de um arquivo de `lib/` exportada pela raiz, também com nome de tipo e função", () => {
    expect(docOf("Provider")).toMatchObject({
      name: "Provider",
      import: "@exemplo/kit",
      description: "A fronteira do kit com o app.",
      props: [expect.objectContaining({ name: "locale", default: '"pt-BR"' })],
    });
    // O `value` é a função (as props dela), não o tipo homônimo.
    expect(docOf("Defaults")).toMatchObject({
      import: "@exemplo/kit",
      description: "Padrões de props para uma subárvore.",
      props: [expect.objectContaining({ name: "value", type: "Defaults", required: true })],
    });
  });

  it("peça que é também tipo, sem TSDoc na função: descrição vazia, nunca a do tipo", () => {
    expect(docOf("Bare").description).toBe("");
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
    expect(doc.events.find((event) => event.name === "onValueChange")).toEqual({
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Avisa a troca do valor.",
    });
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

  it("lê o padrão da desestruturação do `useKitDefaults` no corpo da peça", () => {
    expect(propOf("Kitted", "placement").default).toBe('"bottom"');
    expect(propOf("Kitted", "rows").default).toBe("2");
    expect(propOf("Kitted", "label").default).toBeUndefined();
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

  it("lê os estados de `<nome>States`, com a parte como o autor a escreveu", () => {
    expect(docOf("Widget").states).toEqual([
      { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
      {
        part: ["header", "footer"],
        attr: "data-tone",
        values: ["calm", "loud"],
        when: "O tom em uso.",
      },
    ]);
  });

  it("a peça da família (`WideWidget`) herda os estados só com todas as partes dela", () => {
    expect(docOf("WideWidget").states).toEqual(docOf("Widget").states);
    expect(docOf("OtherWidget").states).toEqual([]);
    expect(docOf("Panel").states).toEqual([]);
  });

  it("família de lista de partes vazia não empresta os estados (`SideNote` não é um `Note`)", () => {
    expect(docOf("Note").states).toEqual([{ part: "root", attr: "data-size", when: "O tamanho." }]);
    expect(docOf("SideNote").states).toEqual([]);
  });

  it("marca `responsive: true` nas props de `<nome>ResponsiveProps` e no `hide`, e só nelas", () => {
    const responsive = docOf("Widget")
      .props.filter((prop) => prop.responsive)
      .map((prop) => prop.name);
    expect(responsive).toEqual(["variant", "tone", "hide"]);
    expect(propOf("Widget", "heading")).not.toHaveProperty("responsive");
  });

  it("o `hide` só aceita breakpoint com o tipo `HideValue`, não pelo nome", () => {
    expect(propOf("OtherWidget", "hide")).not.toHaveProperty("responsive");
  });
});

// Um índice de um arquivo só, extraído à parte: o erro de um contrato
// quebrado não derruba a fixture principal.
function extractAlone(name, source) {
  const dir = path.join(fixtureDir, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "piece.tsx"), source);
  fs.writeFileSync(path.join(dir, "index.ts"), 'export * from "./piece";\n');
  return () =>
    extractApi({
      files: [path.join(dir, "piece.tsx")],
      entries: [{ index: path.join(dir, "index.ts"), import: "@exemplo/kit", dir: "" }],
    });
}

// A camada do kit sobre a cópia do shadcn (`src/primitives/` sobre
// `src/vendor/shadcn/`): a peça reexportada, ou guardada numa constante com o
// TSDoc do kit, sai com as props e os padrões do código da cópia.
describe("camada sobre a cópia do shadcn", () => {
  let layered;
  beforeAll(() => {
    const dir = path.join(fixtureDir, "layer");
    fs.mkdirSync(path.join(dir, "vendor"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "vendor/thing.tsx"),
      [
        'import type { ComponentProps } from "react";',
        'function Thing({ size = "default", ...props }: ComponentProps<"div"> & { size?: "default" | "sm" }) {',
        "  return <div data-size={size} {...props} />;",
        "}",
        'function ThingPart({ tone = "plain", ...props }: ComponentProps<"span"> & { tone?: "plain" | "loud" }) {',
        "  return <span data-tone={tone} {...props} />;",
        "}",
        'function ThingTone({ tone = "soft", className }: { tone?: "soft" | "loud"; className?: string }) {',
        "  return <i data-tone={tone} className={className} />;",
        "}",
        "export { Thing, ThingPart, ThingTone };",
        "",
      ].join("\n"),
    );
    fs.writeFileSync(
      path.join(dir, "layer.tsx"),
      [
        'import { Thing as VendorThing, ThingTone as VendorThingTone } from "./vendor/thing";',
        'import { withClasses } from "./with-classes";',
        "/** Peça da camada, com o TSDoc do kit. */",
        "export const Thing = VendorThing;",
        'export { ThingPart } from "./vendor/thing";',
        "/** Parte ajustada pela camada. */",
        'export const ThingTone = withClasses(VendorThingTone, "rounded-sm");',
        "",
      ].join("\n"),
    );
    fs.writeFileSync(
      path.join(dir, "with-classes.tsx"),
      "export function withClasses<C>(component: C, classes: string): C {\n  return classes ? component : component;\n}\n",
    );
    fs.writeFileSync(path.join(dir, "index.ts"), 'export * from "./layer";\n');
    layered = extractApi({
      files: [
        path.join(dir, "vendor/thing.tsx"),
        path.join(dir, "layer.tsx"),
        path.join(dir, "with-classes.tsx"),
      ],
      entries: [{ index: path.join(dir, "index.ts"), import: "@exemplo/kit", dir: "primitives" }],
    }).docs;
  });
  const layeredDoc = (name) => layered.find((item) => item.path === `primitives/${name}`)?.doc;

  it("a constante sai com o padrão do código da cópia e o TSDoc da camada", () => {
    const doc = layeredDoc("Thing");
    expect(doc?.description).toBe("Peça da camada, com o TSDoc do kit.");
    expect(doc?.props.find((prop) => prop.name === "size")?.default).toBe('"default"');
  });

  it("a parte reexportada sai, com o padrão do código da cópia", () => {
    expect(layeredDoc("ThingPart")?.props.find((prop) => prop.name === "tone")?.default).toBe(
      '"plain"',
    );
  });

  it("a parte com `withClasses` sai com o padrão do código da cópia e o TSDoc da camada", () => {
    const doc = layeredDoc("ThingTone");
    expect(doc?.description).toBe("Parte ajustada pela camada.");
    expect(doc?.props.find((prop) => prop.name === "tone")?.default).toBe('"soft"');
  });

  it("a cópia não vira peça própria fora do índice", () => {
    expect(layered.map((item) => item.path).sort()).toEqual([
      "primitives/Thing",
      "primitives/ThingPart",
      "primitives/ThingTone",
    ]);
  });
});

describe("apiSourceFiles", () => {
  const srcDir = path.join(import.meta.dirname, "../../../packages/reactify/src");
  const relative = () => apiSourceFiles(srcDir).map((file) => path.relative(srcDir, file));

  it("lê as cópias do shadcn (`src/vendor/shadcn`), que os primitivos reexportam", () => {
    expect(relative()).toContain(path.join("vendor", "shadcn", "card.tsx"));
  });

  it("lê os provedores de `lib/` (KitProvider e KitDefaults), e nenhum outro arquivo de `lib/`", () => {
    const fromLib = relative().filter((file) => file.startsWith(`lib${path.sep}`));
    expect(fromLib.sort()).toEqual([
      path.join("lib", "kit-defaults.tsx"),
      path.join("lib", "kit-provider.tsx"),
    ]);
  });

  it("continua lendo componentes e primitivos, sem stories nem testes", () => {
    const files = relative();
    expect(files).toContain(path.join("components", "actions", "button", "button.tsx"));
    expect(files.some((file) => file.startsWith(`primitives${path.sep}`))).toBe(true);
    expect(files.some((file) => /\.(test|stories)\./.test(file))).toBe(false);
  });
});

describe("contrato dos estados quebrado: erro no build, nunca em silêncio", () => {
  it("estado numa parte que a peça não tem, com o nome da lista", () => {
    const run = extractAlone(
      "states-bad-part",
      `
export const sealParts = ["label"] as const;
export const sealStates = [
  { part: "icon", attr: "data-on", when: "Ligado." },
] as const;
export function Seal(props: { classNames?: Partial<Record<"label", string>> }) {
  return <span className={props.classNames?.label} />;
}
`,
    );
    expect(run).toThrow(/sealStates.*"icon"/);
  });

  it("família com `<família>States` sem `<família>Parts`, com o nome da lista", () => {
    const run = extractAlone(
      "states-no-parts",
      `
export const badgeStates = [{ part: "root", attr: "data-on", when: "Ligado." }] as const;
export function WideBadge(props: { classNames?: Partial<Record<"label", string>> }) {
  return <span className={props.classNames?.label} />;
}
`,
    );
    expect(run).toThrow(/badgeStates.*badgeParts/);
  });
});

// Os tokens de um trecho realçado, numa lista só (as linhas juntas).
function tokensOf(component, code) {
  const lines = docOf(component).highlight?.[code];
  if (!lines) throw new Error(`${component}: sem realce para ${code}`);
  return lines.flat();
}

const refsOf = (tokens) => tokens.filter((token) => token.ref).map((token) => token.ref);

// Um tipo do dicionário pela chave (o nome, ou o nome com o arquivo quando
// dois tipos do kit têm o mesmo nome).
function typeOf(id) {
  const found = types.find((item) => item.id === id);
  if (!found) throw new Error(`${id} não entrou no dicionário de tipos`);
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

  it("dois tipos com o mesmo nome: cada citação liga ao tipo certo, por chave própria", () => {
    // O `Span` público é o da grade; o `WidgetField` cita o do formulário.
    expect(typeOf("Span-form")).toMatchObject({
      name: "Span",
      internal: true,
      definition: "type Span = 1 | 2;",
      usedByTypes: ["WidgetField"],
    });
    expect(refsOf(typeOf("WidgetField").lines.flat())).toEqual(["Span-form"]);
    expect(types.find((item) => item.id === "Span")?.usedByTypes ?? []).toEqual([]);
  });

  it("a definição de interface guarda o TSDoc de cada membro, sem ref no comentário", () => {
    const field = typeOf("WidgetField");
    expect(field.definition).toContain("/** Colunas do campo (não é a WidgetTone). */");
    expect(refsOf(field.lines.flat())).not.toContain("WidgetTone");
  });

  it("homônimos em arquivos de mesmo nome: a chave leva o caminho e não colide", () => {
    expect(refsOf(typeOf("WidgetField").lines.flat())).toEqual(["Span-form"]);
    expect(refsOf(typeOf("WidgetExtra").lines.flat())).toEqual(["Span-extra-form"]);
    expect(typeOf("Span-extra-form").definition).toBe("type Span = 3;");
  });

  it("o tipo diz, pela chave, os tipos que a definição cita (o JSON público não tem tokens)", () => {
    expect(typeOf("WidgetField").types).toEqual(["Span-form"]);
    expect(typeOf("WidgetAction").types).toEqual(["WidgetBase", "WidgetTone"]);
    expect(typeOf("WidgetTone").types).toEqual([]);
  });

  it("o resolvido mantém o `null` escrito, na ordem do autor", () => {
    expect(propOf("Widget", "scale").resolvedType).toBe('"lg" | "sm" | "md" | null');
  });

  it("sem resolvido quando ele só cita parâmetro de tipo", () => {
    expect(propOf("Chooser", "value")).not.toHaveProperty("resolvedType");
    // Também na assinatura de função e no `keyof`.
    expect(propOf("Chooser", "pick")).not.toHaveProperty("resolvedType");
    // E dentro de um tipo condicional (`Output<V>`, como o `output<S>` do zod).
    expect(propOf("Chooser", "handle")).not.toHaveProperty("resolvedType");
  });

  it("guarda ao lado o tipo resolvido, com a união expandida, quando ele difere", () => {
    expect(propOf("Widget", "surface")).toMatchObject({
      type: "KitVariant",
      resolvedType: '"flat" | "tonal"',
    });
    expect(propOf("Widget", "heading")).not.toHaveProperty("resolvedType");
  });
});

// Quando o tipo escrito não serve (cita o que o leitor não abre, ou o
// overload diverge), vale o tipo que o TS resolve.
describe("tipo da prop: as regras de recuo", () => {
  it("descarta o `never` do membro do overload que proíbe a prop", () => {
    expect(propOf("Picker", "limit").type).toBe("number");
  });

  it("escritas diferentes nos membros do overload: vale o resolvido", () => {
    expect(propOf("Picker", "range").type).toBe("boolean");
  });

  it('acesso indexado (`WidgetAction["label"]`): vale o resolvido', () => {
    expect(propOf("Widget", "size").type).toBe("string");
  });

  it("assinatura de método: o tipo é a função, não o retorno", () => {
    expect(propOf("Widget", "load").type).toBe("(value: string) => Promise<number>");
  });

  it("função cujo retorno é uma união: o `|` fica no retorno", () => {
    expect(docOf("Widget").events.find((event) => event.name === "onDone").type).toBe(
      "() => void | Promise<unknown>",
    );
  });

  it("tipo interno que o índice não exporta: o resolvido, com os valores", () => {
    expect(propOf("Widget", "mood").resolvedType ?? propOf("Widget", "mood").type).toBe(
      '"calm" | "busy"',
    );
  });
});

describe("tema do realce", () => {
  it("é o mesmo `defaultCodeTheme` dos blocos de código do kit", async () => {
    const { defaultCodeTheme } = await import("@geminexus/reactify/lib/highlighter");
    const [light, dark] = await Promise.all([defaultCodeTheme.light(), defaultCodeTheme.dark()]);
    expect(themes).toEqual({ light: light.default.name, dark: dark.default.name });
  });
});

describe("writeApi", () => {
  const outDir = path.join(fixtureDir, "out/api");

  it("troca a pasta inteira: some o que não existe mais e não sobra pasta de troca", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "Antigo.json"), "{}\n");
    writeApi(
      {
        docs: [{ path: "Widget", doc: { name: "Widget" } }],
        types: [{ id: "Span-form", name: "Span" }],
      },
      [outDir],
    );
    expect(fs.readdirSync(outDir).sort()).toEqual(["Widget.json", "index.json", "types"]);
    expect(fs.readdirSync(path.join(outDir, "types"))).toEqual(["Span-form.json"]);
    expect(fs.readdirSync(path.dirname(outDir))).toEqual(["api"]);
  });

  // Outro processo (o `docs:up`, um segundo gerador) não vê a pasta sumir
  // e voltar quando nada mudou.
  it("não troca a pasta quando o conteúdo é o mesmo do disco", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    const api = (name) => ({
      docs: [{ path: "Widget", doc: { name } }],
      types: [{ id: "Span-form", name: "Span" }],
    });
    writeApi(api("Widget"), [outDir]);
    const first = fs.statSync(outDir).ino;
    writeApi(api("Widget"), [outDir]);
    expect(fs.statSync(outDir).ino).toBe(first);
    writeApi(api("Widget2"), [outDir]);
    expect(fs.statSync(outDir).ino).not.toBe(first);
    expect(JSON.parse(fs.readFileSync(path.join(outDir, "Widget.json"), "utf8"))).toEqual({
      name: "Widget2",
    });
  });

  it("apaga só a pasta de troca velha (a de outra execução em andamento fica)", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    const old = new Date(Date.now() - 60 * 60 * 1000);
    for (const name of ["new-velha", "old-velha"]) {
      fs.mkdirSync(`${outDir}.${name}`, { recursive: true });
      fs.utimesSync(`${outDir}.${name}`, old, old);
    }
    fs.mkdirSync(`${outDir}.new-andamento`, { recursive: true });
    writeApi({ docs: [], types: [] }, [outDir]);
    expect(fs.readdirSync(path.dirname(outDir)).sort()).toEqual(["api", "api.new-andamento"]);
  });

  it("na pasta pública, grava sem os tokens de realce (só o site os usa)", () => {
    fs.rmSync(path.dirname(outDir), { recursive: true, force: true });
    writeApi(
      {
        docs: [{ path: "Widget", doc: { name: "Widget", highlight: { a: [] } } }],
        types: [{ id: "Span", name: "Span", lines: [] }],
      },
      [{ dir: outDir, tokens: false }],
    );
    const read = (file) => JSON.parse(fs.readFileSync(path.join(outDir, file), "utf8"));
    expect(read("Widget.json")).toEqual({ name: "Widget" });
    expect(read("types/Span.json")).toEqual({ id: "Span", name: "Span" });
  });
});
