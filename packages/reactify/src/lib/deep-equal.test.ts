import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { deepEqual } from "./deep-equal";

describe("deepEqual", () => {
  it("objeto literal, array e Date valem pelo conteúdo", () => {
    expect(
      deepEqual(
        { nome: "Ana", itens: [{ qtd: 2 }], entrega: new Date(2026, 4, 20) },
        { nome: "Ana", itens: [{ qtd: 2 }], entrega: new Date(2026, 4, 20) },
      ),
    ).toBe(true);
    expect(deepEqual({ itens: [1, 2] }, { itens: [2, 1] })).toBe(false);
    expect(deepEqual(new Date(2026, 4, 20), new Date(2026, 4, 21))).toBe(false);
  });

  it("chave com undefined não é chave ausente, e o resto vale pela identidade", () => {
    expect(deepEqual({ nome: undefined }, {})).toBe(false);
    const nota = new File(["a"], "nota.pdf");
    expect(deepEqual({ nota }, { nota })).toBe(true);
    expect(deepEqual({ nota }, { nota: new File(["a"], "nota.pdf") })).toBe(false);
  });

  it("elemento React vale por tipo, key e props, e a função pela identidade", () => {
    expect(
      deepEqual(createElement("svg", { className: "a" }), createElement("svg", { className: "a" })),
    ).toBe(true);
    expect(
      deepEqual(createElement("svg", { className: "a" }), createElement("svg", { className: "b" })),
    ).toBe(false);
    expect(
      deepEqual(
        createElement("svg", { key: "x", className: "a" }),
        createElement("svg", { key: "y", className: "a" }),
      ),
    ).toBe(false);
    expect(deepEqual({ onClick: () => {} }, { onClick: () => {} })).toBe(false);
  });

  it("soma das regras: Date e elemento React dentro do mesmo objeto", () => {
    const make = () => ({
      quando: new Date(2026, 4, 20),
      icone: createElement("path", { d: "M0" }),
      lista: [{ qtd: 1 }],
    });
    expect(deepEqual(make(), make())).toBe(true);
    expect(deepEqual(make(), { ...make(), quando: new Date(2026, 4, 21) })).toBe(false);
  });
});
