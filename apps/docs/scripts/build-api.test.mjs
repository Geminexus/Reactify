import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { extractApi } from "./build-api.mjs";

// Um pacote mínimo em `.cache` (fora do git): dentro do app, o TypeScript acha
// os tipos do React subindo até o `node_modules`.
const fixtureDir = path.join(import.meta.dirname, "../.cache/build-api-fixture");

const widget = `
import type { ComponentProps, ReactNode } from "react";

export const widgetParts = ["root", "header", "footer"] as const;

interface WidgetSlotProps {
  header: { title: string };
  empty: { query: string };
}

export interface WidgetProps extends ComponentProps<"div"> {
  /** Texto do cabeçalho. */
  heading: string;
  /** Estilo da superfície. Padrão: \`tonal\`. */
  variant?: "flat" | "tonal";
  /** Etapa do pedido (literais únicos: o TS ordena a união pela criação do tipo). */
  stage?: "pedido-novo" | "pedido-pago" | "pedido-enviado" | "pedido-entregue";
  /** Avisa a troca do valor. */
  onValueChange?: (value: string) => void;
  /** Conteúdo trocável por parte. */
  slots?: { [K in keyof WidgetSlotProps]?: (props: WidgetSlotProps[K]) => ReactNode };
}

/** Caixa de exemplo. */
export function Widget({ heading, ...rest }: WidgetProps) {
  return <div {...rest}>{heading}</div>;
}
`;

const hidden = `
/** Peça interna: o índice não a exporta. */
export function Hidden({ label }: { label: string }) {
  return <span>{label}</span>;
}
`;

let docs;

beforeAll(() => {
  fs.rmSync(fixtureDir, { recursive: true, force: true });
  fs.mkdirSync(fixtureDir, { recursive: true });
  fs.writeFileSync(path.join(fixtureDir, "widget.tsx"), widget);
  fs.writeFileSync(path.join(fixtureDir, "hidden.tsx"), hidden);
  fs.writeFileSync(path.join(fixtureDir, "index.ts"), 'export * from "./widget";\n');
  docs = extractApi({
    files: [path.join(fixtureDir, "widget.tsx"), path.join(fixtureDir, "hidden.tsx")],
    entries: [{ index: path.join(fixtureDir, "index.ts"), import: "@exemplo/kit", dir: "" }],
  });
});

afterAll(() => {
  fs.rmSync(fixtureDir, { recursive: true, force: true });
});

function widgetDoc() {
  const found = docs.find((item) => item.path === "Widget");
  if (!found) throw new Error("Widget não foi gerado");
  return found.doc;
}

describe("extractApi", () => {
  it("gera só o que o índice exporta, com o import dele", () => {
    expect(docs.map((item) => item.path)).toEqual(["Widget"]);
    expect(widgetDoc()).toMatchObject({
      name: "Widget",
      import: "@exemplo/kit",
      description: "Caixa de exemplo.",
    });
  });

  it("põe o on* em events e o tira de props", () => {
    const doc = widgetDoc();
    expect(doc.events).toEqual([
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Avisa a troca do valor.",
      },
    ]);
    expect(doc.props.map((prop) => prop.name)).not.toContain("onValueChange");
  });

  it("deixa fora as props herdadas de ComponentProps<'div'>", () => {
    const doc = widgetDoc();
    const names = [...doc.props, ...doc.events].map((item) => item.name);
    expect(names).not.toContain("id");
    expect(names).not.toContain("onClick");
    expect(doc.props.map((prop) => prop.name)).toEqual(["heading", "variant", "stage", "slots"]);
  });

  it("lê o padrão do TSDoc quando o docgen não acha", () => {
    const variant = widgetDoc().props.find((prop) => prop.name === "variant");
    expect(variant).toMatchObject({ default: "tonal", required: false });
    const heading = widgetDoc().props.find((prop) => prop.name === "heading");
    expect(heading).toMatchObject({ type: "string", required: true });
    expect(heading.default).toBeUndefined();
  });

  it("quebra a união longa em linhas e mantém a curta numa só", () => {
    const props = widgetDoc().props;
    expect(props.find((prop) => prop.name === "variant").type).toBe('"flat" | "tonal"');
    expect(props.find((prop) => prop.name === "stage").type).toBe(
      '"pedido-novo" | "pedido-pago"\n| "pedido-enviado" | "pedido-entregue"',
    );
  });

  it("tira as partes de <nome>Parts e os slots das chaves do tipo de slots", () => {
    const doc = widgetDoc();
    expect(doc.parts).toEqual(["root", "header", "footer"]);
    expect(doc.slots).toEqual(["header", "empty"]);
  });
});
