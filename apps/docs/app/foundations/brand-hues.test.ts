import { describe, expect, it } from "vitest";

import { collisions } from "../../examples/cor/marca";

// O trecho da página de Cor diz o que o `checkThemeHues` devolve para o
// vermelho de marca: a afirmação roda aqui.
describe("marca perto do erro da página de Cor", () => {
  it("acusa o erro a 22,4° da marca", () => {
    expect(collisions).toEqual([
      { token: "destructive", brandHue: 17.6, tokenHue: 40, distance: 22.4 },
    ]);
  });
});
