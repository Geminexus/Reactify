import { describe, expect, it } from "vitest";

import { fieldStates, fieldVariants, otpFieldStates } from "./field-types";

// Os `*States` ficam em literal (o gerador da API do site os lê assim); este
// teste os mantém iguais à lista de estilos da moldura.
describe("estados da moldura", () => {
  it("data-variant lista os mesmos valores de fieldVariants", () => {
    for (const states of [fieldStates, otpFieldStates]) {
      const variant = states.find((state) => state.attr === "data-variant");
      expect(variant && "values" in variant ? variant.values : undefined).toEqual(fieldVariants);
    }
  });
});
