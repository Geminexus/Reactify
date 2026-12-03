import { describe, expect, it } from "vitest";

import { resolveCssLength } from "./css-length";

describe("resolveCssLength", () => {
  it.each([
    ["4", "calc(var(--spacing) * 4)"],
    ["1.5", "calc(var(--spacing) * 1.5)"],
  ])("número puro %s vira token de espaçamento", (value, expected) => {
    expect(resolveCssLength(value, "X")).toBe(expected);
  });

  it.each(["30%", "4rem", "-8px", "var(--a)", "calc(100% - 2rem)", "env(safe-area-inset-top)"])(
    "devolve %s como veio",
    (value) => {
      expect(resolveCssLength(value, "X")).toBe(value);
    },
  );

  it.each(["", "calc(1px) calc(2px)", "var(--a))", "red", "4rem; color: red"])(
    "lança erro com o dono para %j",
    (value) => {
      expect(() => resolveCssLength(value, "X")).toThrow("X: valor inválido");
    },
  );
});
