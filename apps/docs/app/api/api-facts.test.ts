import { describe, expect, it } from "vitest";

import type { ApiDoc } from "./api-doc";
import { apiFact, fillApiFacts, fillApiFactTags, parseApiFactRef } from "./api-facts";

const page = {
  name: "Page",
  props: [
    {
      name: "width",
      type: "ContainerWidth",
      resolvedType: '"full" | "contained" | "narrow"',
      default: '"full"',
      description: "",
      required: false,
    },
    { name: "title", type: "ReactNode", description: "", required: false },
  ],
  slots: ["title"],
  parts: [],
} as unknown as ApiDoc;

describe("parseApiFactRef", () => {
  it("lê a peça e a prop", () => {
    expect(parseApiFactRef("Page.width", "default")).toEqual({ component: "Page", prop: "width" });
    expect(parseApiFactRef("DataTable", "slots")).toEqual({
      component: "DataTable",
      prop: undefined,
    });
  });

  it("lança dizendo o formato quando falta ou sobra a prop", () => {
    expect(() => parseApiFactRef("Page", "default")).toThrow(/of="Page.width"/);
    expect(() => parseApiFactRef("Page.width", "slots")).toThrow(/só a peça/);
  });
});

describe("apiFact", () => {
  it("dá o padrão, os valores e os slots da API", () => {
    expect(apiFact(page, "default", { component: "Page", prop: "width" })).toEqual(['"full"']);
    expect(apiFact(page, "values", { component: "Page", prop: "width" })).toEqual([
      '"full"',
      '"contained"',
      '"narrow"',
    ]);
    expect(apiFact(page, "slots", { component: "Page" })).toEqual(["title"]);
  });

  it("lança com prop inexistente, sem padrão, sem valores literais ou sem partes", () => {
    expect(() => apiFact(page, "default", { component: "Page", prop: "largura" })).toThrow(
      /a prop "largura" não existe/,
    );
    expect(() => apiFact(page, "default", { component: "Page", prop: "title" })).toThrow(
      /não tem padrão literal/,
    );
    expect(() => apiFact(page, "values", { component: "Page", prop: "title" })).toThrow(
      /não é uma lista de valores/,
    );
    expect(() => apiFact(page, "parts", { component: "Page" })).toThrow(/não tem parts/);
  });
});

describe("fillApiFacts", () => {
  it("troca o elemento do texto pelo fato, em código", async () => {
    const paragraph = {
      type: "paragraph",
      children: [
        { type: "text", value: "O padrão é " },
        {
          type: "mdxJsxTextElement",
          name: "ApiDefault",
          attributes: [{ type: "mdxJsxAttribute", name: "of", value: "Page.width" }],
        },
        { type: "text", value: "." },
      ],
    };
    await fillApiFacts({ type: "root", children: [paragraph] }, () => page);
    expect(paragraph.children).toEqual([
      { type: "text", value: "O padrão é " },
      { type: "inlineCode", value: '"full"' },
      { type: "text", value: "." },
    ]);
  });

  it("lança quando a peça não tem API gerada", async () => {
    const tree = {
      type: "root",
      children: [
        {
          type: "mdxJsxFlowElement",
          name: "ApiSlots",
          attributes: [{ type: "mdxJsxAttribute", name: "of", value: "Nada" }],
        },
      ],
    };
    await expect(fillApiFacts(tree, () => undefined)).rejects.toThrow(/sem API gerada para "Nada"/);
  });
});

describe("fillApiFactTags", () => {
  // O valor da string depois da troca, como o módulo o veria.
  const valueOf = (source: string) => Function(`return ${source}`)() as string;

  it("troca a marcação no texto do .doc.tsx pelo fato, em qualquer aspas", () => {
    const single = fillApiFactTags(`'O padrão é <ApiDefault of="Page.width" />.'`, () => page);
    expect(valueOf(single)).toBe('O padrão é `"full"`.');
    const double = fillApiFactTags(`"Slots: <ApiSlots of=\\"Page\\" />."`, () => page);
    expect(valueOf(double)).toBe("Slots: `title`.");
    const template = fillApiFactTags('`Valores: <ApiValues of="Page.width" />.`', () => page);
    expect(valueOf(template)).toBe('Valores: `"full"`, `"contained"`, `"narrow"`.');
  });

  it("deixa o código sem marcação como está", () => {
    const source = 'const text = "Sem fato da API.";';
    expect(fillApiFactTags(source, () => page)).toBe(source);
  });

  it("lança com o nome que não existe", () => {
    expect(() => fillApiFactTags(`'<ApiDefault of="Page.largura" />'`, () => page)).toThrow(
      /a prop "largura" não existe/,
    );
    expect(() => fillApiFactTags(`'<ApiSlots of="Nada" />'`, () => undefined)).toThrow(
      /sem API gerada para "Nada"/,
    );
  });
});
