import { describe, expect, it } from "vitest";

import { docImports, importLines } from "./import-lines";

describe("importLines", () => {
  it("uma linha por módulo, com as peças na ordem dada", () => {
    expect(
      importLines([
        { name: "KitProvider", from: "@geminexus/reactify" },
        { name: "Button", from: "@geminexus/reactify/primitives" },
        { name: "KitDefaults", from: "@geminexus/reactify" },
      ]),
    ).toEqual([
      { from: "@geminexus/reactify", names: ["KitProvider", "KitDefaults"] },
      { from: "@geminexus/reactify/primitives", names: ["Button"] },
    ]);
  });

  it("não repete a peça que aparece duas vezes no mesmo módulo", () => {
    expect(
      importLines([
        { name: "KitProvider", from: "@geminexus/reactify" },
        { name: "KitDefaults", from: "@geminexus/reactify" },
        { name: "KitProvider", from: "@geminexus/reactify" },
      ]),
    ).toEqual([{ from: "@geminexus/reactify", names: ["KitProvider", "KitDefaults"] }]);
  });
});

describe("docImports", () => {
  const apis = [
    { name: "KitProvider", import: "@geminexus/reactify" },
    { name: "KitDefaults", import: "@geminexus/reactify" },
  ];

  it("lista o nome da página e as peças de `api`, sem repetir", () => {
    expect(docImports("KitProvider", ["KitProvider", "KitDefaults"], apis)).toEqual([
      { name: "KitProvider", from: "@geminexus/reactify" },
      { name: "KitDefaults", from: "@geminexus/reactify" },
    ]);
  });

  it("peça sem API carregada cai no import da raiz", () => {
    expect(docImports("Button", ["Button"], [])).toEqual([
      { name: "Button", from: "@geminexus/reactify" },
    ]);
  });
});
