import { describe, expect, it } from "vitest";

import { failures } from "../../examples/tema/ocean-contrast";

// O trecho da página de Tema diz que o tema "ocean" passa: a afirmação roda aqui.
describe("tema ocean da página de Tema", () => {
  it("passa o contraste no claro e no escuro", () => {
    expect(failures).toEqual([]);
  });
});
