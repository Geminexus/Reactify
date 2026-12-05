import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { createDocRegistry, docToc, type ComponentDoc, type ExampleRef } from "./define";

const example = (id: string): ExampleRef => ({
  id,
  load: async () => ({ default: () => null }),
  files: [{ name: `${id}.tsx`, source: "" }],
});

const doc = (fields: Partial<ComponentDoc> = {}): ComponentDoc => ({
  name: "Chip",
  slug: "chip",
  category: "contencao",
  summary: "Marca um estado.",
  usage: { component: () => null, controls: [] },
  api: ["Chip"],
  guide: { props: [], examples: [{ title: "Status", text: "", example: example("chip-status") }] },
  a11y: { notes: [] },
  ...fields,
});

const registry = () =>
  createDocRegistry({
    apiNames: () => new Set(["Chip", "ChipGroup"]),
    exampleIds: () => new Set(["chip-status"]),
  });

describe("defineComponentDoc", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  afterEach(() => error.mockClear());
  afterAll(() => error.mockRestore());

  it("avisa quando um ExampleRef feito à mão traz import que o leitor não copia", () => {
    const handmade: ExampleRef = {
      ...example("chip-status"),
      files: [{ name: "status.tsx", source: 'import { pedidos } from "../fixtures/pedidos";' }],
    };
    registry().define(
      doc({ guide: { props: [], examples: [{ title: "x", text: "", example: handmade }] } }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/status\.tsx.*\.\.\/fixtures\/pedidos/s);
  });

  it("devolve o doc sem aviso quando tudo existe", () => {
    const given = doc({ api: ["Chip", "ChipGroup"] });
    expect(registry().define(given)).toBe(given);
    expect(error).not.toHaveBeenCalled();
  });

  it("avisa quando um nome de `api` não tem ApiDoc, dizendo o nome", () => {
    registry().define(doc({ api: ["Chip", "Chips"] }));
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/"Chips"/);
  });

  it("avisa quando o `name` não é uma peça do kit, dizendo o nome", () => {
    registry().define(doc({ name: "Chips" }));
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/name "Chips"/);
  });

  it("avisa quando dois docs repetem o slug", () => {
    const { define } = registry();
    define(doc());
    define(doc({ name: "ChipGroup" }));
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/"chip".*Chip.*ChipGroup/s);
  });

  it("aceita o mesmo doc de novo (tradução ou recarga no dev)", () => {
    const { define } = registry();
    define(doc());
    define(doc({ summary: "Marks a state." }));
    expect(error).not.toHaveBeenCalled();
  });

  it("avisa quando um exemplo não tem arquivo em examples/", () => {
    registry().define(
      doc({
        guide: { props: [], examples: [{ title: "x", text: "", example: example("chip-x") }] },
      }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/"chip-x"/);
  });
});

describe("docToc", () => {
  const titles = {
    usage: "Uso",
    api: "API",
    anatomy: "Anatomia",
    guide: "Guia",
    props: "Props",
    events: "Eventos",
    slots: "Slots",
    examples: "Exemplos",
    a11y: "Acessibilidade",
  };

  it("segue a ordem fixa e deixa fora a Anatomia e os grupos do Guia sem seção", () => {
    const toc = docToc(doc(), titles);
    expect(toc.map((item) => `${item.level}:${item.title}`)).toEqual([
      "2:Uso",
      "2:API",
      "2:Guia",
      "3:Exemplos",
      "2:Acessibilidade",
    ]);
  });

  it("põe a Anatomia e os Eventos quando o doc os tem", () => {
    const given = doc({
      anatomy: { parts: ["label"], render: () => null },
      guide: {
        props: [{ title: "Cor", text: "", example: example("chip-status") }],
        events: [{ title: "Fechar", text: "", example: example("chip-status") }],
        examples: [],
      },
    });
    expect(docToc(given, titles).map((item) => item.title)).toEqual([
      "Uso",
      "API",
      "Anatomia",
      "Guia",
      "Props",
      "Eventos",
      "Acessibilidade",
    ]);
  });
});
