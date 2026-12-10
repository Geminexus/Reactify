import { describe, expect, it } from "vitest";

import { highlightMatch } from "./highlight-match";

describe("highlightMatch", () => {
  it("'pao' marca 'Pão' sem caixa nem acento", () => {
    expect(highlightMatch("Pão de queijo", "pao")).toEqual([
      { text: "Pão", match: true },
      { text: " de queijo", match: false },
    ]);
  });

  it("ignora a caixa", () => {
    expect(highlightMatch("Caneca BRANCA", "branca")).toEqual([
      { text: "Caneca ", match: false },
      { text: "BRANCA", match: true },
    ]);
  });

  it("marca o termo em dois lugares", () => {
    expect(highlightMatch("casa da casa", "casa")).toEqual([
      { text: "casa", match: true },
      { text: " da ", match: false },
      { text: "casa", match: true },
    ]);
  });

  it("termo vazio ou só espaços não marca", () => {
    expect(highlightMatch("Pedido 10", "")).toEqual([{ text: "Pedido 10", match: false }]);
    expect(highlightMatch("Pedido 10", "  ")).toEqual([{ text: "Pedido 10", match: false }]);
  });

  it("sem ocorrência devolve o texto inteiro sem marca; texto vazio, lista vazia", () => {
    expect(highlightMatch("Pedido", "xyz")).toEqual([{ text: "Pedido", match: false }]);
    expect(highlightMatch("", "a")).toEqual([]);
  });

  it("acento decomposto mantém os índices do texto original", () => {
    const decomposed = "Café com leite"; // "é" como e + acento combinante
    const parts = highlightMatch(decomposed, "cafe");
    expect(parts.map((p) => p.text).join("")).toBe(decomposed);
    expect(parts[0]).toEqual({ text: "Café", match: true });
    expect(highlightMatch("Café com leite", "café")[0]).toEqual({
      text: "Café",
      match: true,
    });
  });

  it("caracteres especiais do termo valem como texto", () => {
    expect(highlightMatch("a.b (c)", ".b (")[0]).toEqual({ text: "a", match: false });
    expect(highlightMatch("a.b (c)", ".b (")[1]).toEqual({ text: ".b (", match: true });
  });
});
