import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { codeFence } from "./code-fence";

describe("codeFence", () => {
  it("tira o texto e a linguagem da cerca, sem a quebra do fim", () => {
    const code = createElement("code", { className: "language-sh" }, "pnpm add x\n");
    expect(codeFence(code)).toEqual({ source: "pnpm add x", language: "sh" });
  });

  it("usa `text` quando a cerca não diz a linguagem", () => {
    expect(codeFence(createElement("code", null, "valor"))?.language).toBe("text");
  });

  it("devolve `undefined` quando o `pre` não traz um `code` só de texto", () => {
    expect(codeFence("solto")).toBeUndefined();
    expect(codeFence(createElement("code", null, createElement("span", null, "x")))).toBe(
      undefined,
    );
  });
});
