import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import {
  createDocRegistry,
  docToc,
  exampleRef,
  type ComponentDoc,
  type ExampleRef,
} from "./define";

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
  thumbnail: null,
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

  it("avisa membro sem ApiDoc e membro repetido na página", () => {
    const member = (name: string) => ({ name, text: "x", example: example("chip-status") });
    // Fora do `api` também: o primeiro aviso é o de peça que não existe.
    registry().define(doc({ members: [member("Chipz")] }));
    expect(error.mock.calls[0][0]).toMatch(/membro "Chipz" não é uma peça do kit/);
    error.mockClear();
    registry().define(
      doc({ api: ["Chip", "ChipGroup"], members: [member("ChipGroup"), member("ChipGroup")] }),
    );
    registry().define(doc({ members: [member("Chip")] }));
    expect(error).toHaveBeenCalledTimes(2);
    expect(error.mock.calls[0][0]).toMatch(/"ChipGroup".*repetido/s);
    expect(error.mock.calls[1][0]).toMatch(/"Chip".*repetido/s);
  });

  it("avisa membro fora de `api` e `related` sem ApiDoc", () => {
    registry().define(
      doc({
        api: ["Chip"],
        members: [{ name: "ChipGroup", text: "x", example: example("chip-status") }],
      }),
    );
    registry().define(doc({ related: ["ChipGroup", "Botao"] }));
    expect(error).toHaveBeenCalledTimes(2);
    expect(error.mock.calls[0][0]).toMatch(/membro "ChipGroup".*`api`/s);
    expect(error.mock.calls[1][0]).toMatch(/related "Botao"/);
  });

  it("avisa exemplo de membro sem arquivo", () => {
    registry().define(
      doc({
        api: ["Chip", "ChipGroup"],
        members: [{ name: "ChipGroup", text: "x", example: example("chip-grupo") }],
      }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/"chip-grupo"/);
  });
});

describe("docToc", () => {
  const titles = {
    usage: "Uso",
    api: "API",
    anatomy: "Anatomia",
    members: "Peças",
    guide: "Guia",
    props: "Props",
    events: "Eventos",
    slots: "Slots",
    examples: "Exemplos",
    a11y: "Acessibilidade",
    related: "Veja também",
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

  it("põe as Peças depois da Anatomia (um item por membro) e o Veja também no fim", () => {
    const given = doc({
      members: [{ name: "ChipGroup", text: "x", example: example("chip-status") }],
      related: ["Button"],
    });
    expect(docToc(given, titles).map((item) => `${item.level}:${item.id}:${item.title}`)).toEqual([
      "2:usage:Uso",
      "2:api:API",
      "2:members:Peças",
      "3:chip-group:ChipGroup",
      "2:guide:Guia",
      "3:examples:Exemplos",
      "2:accessibility:Acessibilidade",
      "2:related:Veja também",
    ]);
  });
});

describe("exampleRef", () => {
  const files = { "pedido.tsx": "export default function Pedido() {\n  return null;\n}" };

  it("abre em Desktop quando não diz a largura", () => {
    expect(exampleRef("chip-status", files, "wide")).toMatchObject({
      layout: "wide",
      width: "desktop",
    });
    expect(exampleRef("chip-status", files).width).toBe("desktop");
  });

  it("aceita o layout e a largura inicial juntos", () => {
    expect(exampleRef("chip-status", files, { layout: "app", width: "mobile" })).toMatchObject({
      layout: "app",
      width: "mobile",
    });
    expect(exampleRef("chip-status", files, { width: "tablet" })).toMatchObject({
      layout: undefined,
      width: "tablet",
    });
  });

  it("dá ao quadro de app a altura de tela, ou a do conteúdo quando pedida", () => {
    expect(exampleRef("chip-status", files, "app").height).toBe("fill");
    expect(exampleRef("chip-status", files, { layout: "app", height: "content" }).height).toBe(
      "content",
    );
    expect(exampleRef("chip-status", files, "wide").height).toBeUndefined();
  });
});
