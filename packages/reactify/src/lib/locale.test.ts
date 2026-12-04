import { describe, expect, it } from "vitest";

import { resolveByLocale } from "./locale";

describe("resolveByLocale", () => {
  const table = { "pt-BR": "br", "pt-PT": "pt", "en-US": "us", es: "es" };

  it("acha a chave exata", () => {
    expect(resolveByLocale(table, "pt-PT")).toBe("pt");
  });

  it("cai na mesma língua: a chave sem região antes, depois a primeira com região", () => {
    expect(resolveByLocale(table, "es-MX")).toBe("es");
    expect(resolveByLocale(table, "en-GB")).toBe("us");
    expect(resolveByLocale(table, "pt")).toBe("br");
    expect(resolveByLocale({ en: "base", "en-US": "us" }, "en-GB")).toBe("base");
  });

  it("devolve undefined quando nenhuma língua serve", () => {
    expect(resolveByLocale(table, "xx-YY")).toBeUndefined();
    expect(resolveByLocale(table, "constructor")).toBeUndefined();
  });
});
