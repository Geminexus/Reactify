import { describe, expect, it } from "vitest";

import { revealOffset, scrollPaddingPx, stepOffset, toLogicalSpan } from "./scroll-region";

// Vista de 400px com 24px de folga em cada ponta: a área "à vista" vai de 24 a 376.
const view = { size: 400, paddingStart: 24, paddingEnd: 24 };

describe("revealOffset", () => {
  it("nearest: o item escondido antes volta até a folga do início", () => {
    expect(revealOffset({ start: -50, end: 30 }, view, "nearest")).toBe(-74);
  });

  it("nearest: o item escondido depois vem até a folga do fim", () => {
    expect(revealOffset({ start: 350, end: 430 }, view, "nearest")).toBe(54);
  });

  it("nearest: o item já à vista, fora da folga, não rola", () => {
    expect(revealOffset({ start: 24, end: 376 }, view, "nearest")).toBe(0);
    expect(revealOffset({ start: 100, end: 200 }, view, "nearest")).toBe(0);
  });

  it("nearest: o item maior que a vista alinha pelo início, sem passar dele", () => {
    expect(revealOffset({ start: 100, end: 900 }, view, "nearest")).toBe(76);
  });

  it("center: o meio do item vai ao meio da área à vista", () => {
    expect(revealOffset({ start: 500, end: 600 }, view, "center")).toBe(350);
    expect(revealOffset({ start: 150, end: 250 }, view, "center")).toBe(0);
  });
});

describe("stepOffset", () => {
  // Itens de 100px com 20px de vão: 0–100, 120–220, 240–340, 360–460, 480–580.
  const items = [0, 120, 240, 360, 480].map((start) => ({ start, end: start + 100 }));

  it("page para a frente: o primeiro item cortado no fim vai à folga do início", () => {
    expect(stepOffset("next", items, view, "page")).toBe(336);
  });

  it("item para a frente: o primeiro item cortado no fim entra inteiro", () => {
    expect(stepOffset("next", items, view, "item")).toBe(84);
  });

  it("page para trás: o último item cortado no início vai à folga do fim", () => {
    const scrolled = items.map(({ start, end }) => ({ start: start - 300, end: end - 300 }));
    // Cortado no início: 0–100 vira -300 a -200, 120–220 vira -180 a -80 e
    // 240–340 vira -60 a 40 (o último). O fim dele (40) vai a 376.
    expect(stepOffset("previous", scrolled, view, "page")).toBe(-336);
  });

  it("item para trás: o último item cortado no início entra inteiro", () => {
    const scrolled = items.map(({ start, end }) => ({ start: start - 300, end: end - 300 }));
    expect(stepOffset("previous", scrolled, view, "item")).toBe(-84);
  });

  it("o item cortado mais largo que a vista cai em 80% da largura", () => {
    const wide = [
      { start: 0, end: 100 },
      { start: 120, end: 900 },
    ];
    expect(stepOffset("next", wide, view, "page")).toBe(320);
    expect(stepOffset("next", wide, view, "item")).toBe(320);
    const before = [
      { start: -900, end: 100 },
      { start: 120, end: 200 },
    ];
    expect(stepOffset("previous", before, view, "page")).toBe(-320);
  });

  it("sem itens (ou sem item cortado do lado), o passo é 80% da largura", () => {
    expect(stepOffset("next", undefined, view, "page")).toBe(320);
    expect(stepOffset("previous", [], view, "item")).toBe(-320);
    const atStart = items.map(({ start, end }) => ({ start: start + 30, end: end + 30 }));
    expect(stepOffset("previous", atStart, view, "page")).toBe(-320);
  });
});

describe("toLogicalSpan", () => {
  const region = { left: 100, right: 500, top: 10, bottom: 210 };

  it("em LTR mede do lado esquerdo da vista", () => {
    const rect = { left: 150, right: 250, top: 0, bottom: 0 };
    expect(toLogicalSpan(rect, region, "inline", false)).toEqual({ start: 50, end: 150 });
  });

  it("em RTL mede do lado direito: o início lógico é a direita", () => {
    const rect = { left: 150, right: 250, top: 0, bottom: 0 };
    expect(toLogicalSpan(rect, region, "inline", true)).toEqual({ start: 250, end: 350 });
  });

  it("no eixo block mede do topo, com ou sem RTL", () => {
    const rect = { left: 0, right: 0, top: 60, bottom: 110 };
    expect(toLogicalSpan(rect, region, "block", true)).toEqual({ start: 50, end: 100 });
  });
});

describe("scrollPaddingPx", () => {
  it("lê px, resolve a porcentagem contra o tamanho visível e trata auto como 0", () => {
    expect(scrollPaddingPx("24px", 400)).toBe(24);
    expect(scrollPaddingPx("10%", 400)).toBe(40);
    expect(scrollPaddingPx("auto", 400)).toBe(0);
    expect(scrollPaddingPx("", 400)).toBe(0);
  });
});
