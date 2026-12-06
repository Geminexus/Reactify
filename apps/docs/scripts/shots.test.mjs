import { describe, expect, it } from "vitest";
import { notesOf, shotName, tilesOf } from "./shots.mjs";

describe("shotName", () => {
  it("vira o caminho da página em slug, com largura e tema", () => {
    expect(shotName("/componentes/page", 390, "dark")).toBe("componentes-page--390-dark.png");
    expect(shotName("/comecar/receitas/detalhe/", 1440, "light")).toBe(
      "comecar-receitas-detalhe--1440-light.png",
    );
  });

  it("chama a raiz de inicio e numera os cortes", () => {
    expect(shotName("/", 820, "light")).toBe("inicio--820-light.png");
    expect(shotName("/estilos/cor", 390, "dark", 2)).toBe("estilos-cor--390-dark-p2.png");
  });
});

describe("tilesOf", () => {
  it("não corta página de até três telas", () => {
    expect(tilesOf(2700, 900)).toEqual([]);
  });

  it("corta em telas, com a última do tamanho que sobra", () => {
    expect(tilesOf(2000, 600)).toEqual([
      { y: 0, height: 600 },
      { y: 600, height: 600 },
      { y: 1200, height: 600 },
      { y: 1800, height: 200 },
    ]);
  });
});

describe("notesOf", () => {
  const clean = { status: 200, overflowX: 0, doubleScroll: 0, errors: [] };

  it("captura limpa não tem nota", () => {
    expect(notesOf(clean)).toEqual([]);
  });

  it("acusa rolagem dupla, lateral, HTTP e console", () => {
    const notes = notesOf({ status: 404, overflowX: 12, doubleScroll: 3299, errors: ["boom"] });
    expect(notes).toEqual([
      "HTTP 404",
      "rolagem lateral de 12px",
      "o documento rola 3299px além da janela junto com o main (rolagem dupla)",
      "1 erro(s) no console: boom",
    ]);
  });
});

describe("notesOf com cortes", () => {
  it("lista até três cortes e conta o resto", () => {
    const notes = notesOf({
      status: 200,
      overflowX: 0,
      doubleScroll: 0,
      errors: [],
      clips: ['a "1" (2px)', 'b "2" (3px)', 'c "3" (4px)', 'd "4" (5px)'],
    });
    expect(notes).toEqual(['4 corte(s): a "1" (2px); b "2" (3px); c "3" (4px)…']);
  });
});

describe("notesOf com contêiner sem largura", () => {
  it("acusa o contêiner encolhido, que não corta nem rola", () => {
    const notes = notesOf({
      status: 200,
      overflowX: 0,
      doubleScroll: 0,
      errors: [],
      collapses: ['div "Pedido #1042" (0px)'],
    });
    expect(notes).toEqual(['1 contêiner(es) sem largura: div "Pedido #1042" (0px)']);
  });
});
