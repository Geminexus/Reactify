import { describe, expect, it } from "vitest";

import { exampleIdOf, examplePath } from "./example-ids";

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
