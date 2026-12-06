import { describe, expect, it } from "vitest";

import { propsOf } from "./usage-values";

describe("propsOf", () => {
  // O estado de uma busca vem de `query`, que não cabe num controle: o
  // controle só do preview troca a peça ao vivo e não entra no código.
  it("o controle com `code: false` vale no preview e fica fora do código", () => {
    const { live, code } = propsOf(
      [
        { prop: "response", kind: "segment", options: ["success", "error"], code: false },
        { prop: "variant", kind: "segment", options: ["flat", "outlined"] },
      ],
      { response: "error", variant: "outlined" },
      {},
    );
    expect(live).toEqual({ response: "error", variant: "outlined" });
    expect(code).toEqual({ variant: "outlined" });
  });
});
