import { describe, expect, it } from "vitest";
import { shotName } from "./shots.mjs";

describe("shotName", () => {
  it("vira o caminho da página em slug, com largura e tema", () => {
    expect(shotName("/componentes/page", 390, "dark")).toBe("componentes-page--390-dark.png");
    expect(shotName("/comecar/receitas/detalhe/", 1440, "light")).toBe(
      "comecar-receitas-detalhe--1440-light.png",
    );
  });

  it("chama a raiz de inicio", () => {
    expect(shotName("/", 820, "light")).toBe("inicio--820-light.png");
  });
});
