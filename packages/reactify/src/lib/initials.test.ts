import { describe, expect, it } from "vitest";

import { initials } from "./initials";

describe("initials", () => {
  it.each([
    ["Maria da Silva", "pt-BR", undefined, "MS"],
    ["joão", "pt-BR", undefined, "J"],
    ["Élio Ávila", "pt-BR", undefined, "ÉÁ"],
    ["(Ana) Paula", "pt-BR", undefined, "AP"],
    ["   ", "pt-BR", undefined, ""],
    ["", "pt-BR", undefined, ""],
    ["Mercado Central", "pt-BR", { max: 1 as const }, "M"],
    ["ismail", "tr", undefined, "İ"],
    ["- 42 Norte", "pt-BR", undefined, "4N"],
    ["Ana - ", "pt-BR", undefined, "A"],
  ])("%j (%s) vira %j", (name, locale, options, expected) => {
    expect(initials(name, locale, options)).toBe(expected);
  });

  it("conta grafemas, não unidades UTF-16", () => {
    expect(initials("\u{1D4D0}na", "en-US")).toBe("\u{1D4D0}");
    // "e" + acento combinante é um grafema só
    expect(initials("élio", "pt-BR")).toBe("É");
  });
});
