import { describe, expect, it } from "vitest";

import { exampleIdOf, examplePath, exampleRefIds } from "./example-ids";

describe("exampleRefIds", () => {
  it("acha o id literal de cada `exampleRef(`, sem repetir", () => {
    const source = [
      '<DocExample title="Lista" example={exampleRef("pedidos-lista", { "lista.tsx": lista }, "app")} />',
      "<DocExample title=\"Filtro\" example={exampleRef('pedidos-filtro', {})} />",
      '<DocExample title="Lista de novo" example={exampleRef("pedidos-lista", {})} />',
      '<DocExample title="Sem literal" example={exampleRef(id, {})} />',
    ].join("\n");
    expect(exampleRefIds(source)).toEqual(["pedidos-lista", "pedidos-filtro"]);
  });
});

describe("examplePath", () => {
  it("tira o caminho em `examples/` de um import `?raw` e de uma chave do glob", () => {
    expect(examplePath("../../../examples/pedidos/dados.ts?raw")).toBe("pedidos/dados.ts");
    expect(examplePath("../../examples/pedidos/lista.example.tsx")).toBe(
      "pedidos/lista.example.tsx",
    );
  });

  it("devolve `undefined` fora de `examples/`", () => {
    expect(examplePath("../../app/page/example.tsx?raw")).toBeUndefined();
  });
});

describe("exampleIdOf", () => {
  it("dá o id do arquivo de exemplo e nada para um arquivo de dados", () => {
    expect(exampleIdOf("pedidos/lista.example.tsx")).toBe("pedidos-lista");
    expect(exampleIdOf("pedidos/dados.ts")).toBeUndefined();
  });
});
