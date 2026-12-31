import { describe, expect, it } from "vitest";

import { clampOffset, panBy, stepScale, ZOOM_FIT, zoomAt, type ZoomBox } from "./lightbox-zoom";

// A imagem de 800×400 ajustada num slide de 800×600 (sobra em cima e embaixo).
const box: ZoomBox = {
  containerWidth: 800,
  containerHeight: 600,
  contentWidth: 800,
  contentHeight: 400,
};

describe("zoom do Lightbox", () => {
  it("o ponto sob o dedo fica no lugar ao ampliar", () => {
    // O dedo a 100px à direita do centro: a 2×, a imagem recua 100px.
    expect(zoomAt(ZOOM_FIT, 2, { x: 100, y: 0 }, box, 4)).toEqual({ scale: 2, x: -100, y: 0 });
  });

  it("a imagem ampliada não deixa vão na caixa, e centra no eixo em que ainda cabe", () => {
    // A 2×: 1600×800 numa caixa de 800×600 → até 400px de lado e 100px na altura.
    expect(clampOffset({ scale: 2, x: 900, y: -900 }, box)).toEqual({ scale: 2, x: 400, y: -100 });
    // A 1,2×: 960×480; a altura (480) ainda cabe em 600, então fica no centro.
    expect(clampOffset({ scale: 1.2, x: 500, y: 50 }, box)).toEqual({ scale: 1.2, x: 80, y: 0 });
  });

  it("o nível não passa do máximo nem fica abaixo do ajuste, que volta ao centro", () => {
    expect(zoomAt(ZOOM_FIT, 9, { x: 0, y: 0 }, box, 4).scale).toBe(4);
    expect(zoomAt({ scale: 2, x: 300, y: 50 }, 0.5, { x: 200, y: 0 }, box, 4)).toBe(ZOOM_FIT);
  });

  it("arrastar só vale com a imagem ampliada, dentro dos limites", () => {
    expect(panBy(ZOOM_FIT, 50, 50, box)).toBe(ZOOM_FIT);
    expect(panBy({ scale: 2, x: 380, y: 0 }, 50, 0, box)).toEqual({ scale: 2, x: 400, y: 0 });
  });

  it("os degraus dobram até o máximo, e um nível quebrado vai ao degrau seguinte", () => {
    expect([1, 2, 4].map((scale) => stepScale(scale, 1, 4))).toEqual([2, 4, 4]);
    expect([4, 2, 1].map((scale) => stepScale(scale, -1, 4))).toEqual([2, 1, 1]);
    // Deixado pela pinça em 2,6×: o botão vai a 4× ou volta a 2×.
    expect(stepScale(2.6, 1, 4)).toBe(4);
    expect(stepScale(2.6, -1, 4)).toBe(2);
    // O máximo fora da escala de dobras é o último degrau.
    expect(stepScale(2, 1, 3)).toBe(3);
  });
});
