import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { fitScale, ThumbnailFrame } from "./thumbnail-frame";

describe("ThumbnailFrame", () => {
  it("deixa a miniatura fora do Tab e do leitor de tela (inert e aria-hidden)", () => {
    const html = renderToStaticMarkup(
      createElement(ThumbnailFrame, null, createElement("button", null, "Aprovar pedido")),
    );
    const frame = /^<div[^>]*>/.exec(html)?.[0] ?? "";
    expect(frame).toContain("inert");
    expect(frame).toContain('aria-hidden="true"');
    // O conteúdo segue no HTML pré-renderizado: a miniatura aparece no 1º quadro.
    expect(html).toContain("<button>Aprovar pedido</button>");
  });
});

describe("fitScale", () => {
  it("reduz a peça até caber no quadro, pelo lado que aperta, com a folga", () => {
    // Quadro 240 × 132 (folga de 8 px): a peça de 448 × 58 cabe na largura.
    expect(fitScale({ width: 240, height: 132 }, { width: 448, height: 58 })).toBeCloseTo(
      224 / 448,
    );
    // A peça alta cabe na altura.
    expect(fitScale({ width: 240, height: 132 }, { width: 100, height: 232 })).toBeCloseTo(
      116 / 232,
    );
  });

  it("não decide antes de medir os dois", () => {
    expect(fitScale(undefined, { width: 10, height: 10 })).toBeUndefined();
    expect(fitScale({ width: 240, height: 132 }, { width: 0, height: 0 })).toBeUndefined();
  });
});
