import { describe, expect, it } from "vitest";

import { deepEqual } from "./form-base";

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
});
