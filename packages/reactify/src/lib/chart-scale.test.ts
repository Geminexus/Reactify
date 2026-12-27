import { describe, expect, it } from "vitest";

import { arcPath, bandScale, labelStride, linearScale, niceScale } from "./chart-scale";

describe("niceScale", () => {
  it("arredonda o domínio para fora, com marcas redondas", () => {
    expect(niceScale(0, 48_200)).toEqual({
      min: 0,
      max: 50_000,
      ticks: [0, 10_000, 20_000, 30_000, 40_000, 50_000],
    });
  });

  it("cobre valores negativos e não deixa resto de ponto flutuante", () => {
    const scale = niceScale(-0.12, 0.31);
    expect(scale.min).toBeLessThanOrEqual(-0.12);
    expect(scale.max).toBeGreaterThanOrEqual(0.31);
    expect(scale.ticks).toContain(0);
    expect(scale.ticks.every((tick) => String(tick).length <= 6)).toBe(true);
  });

  it("série toda igual ou vazia ainda tem um intervalo", () => {
    expect(niceScale(7, 7).min).toBe(0);
    expect(niceScale(7, 7).max).toBeGreaterThanOrEqual(7);
    expect(niceScale(0, 0)).toEqual({ min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] });
    expect(niceScale(Number.NaN, Number.NaN).max).toBe(1);
  });
});

describe("linearScale e bandScale", () => {
  it("leva o domínio ao intervalo, inclusive invertido (o eixo vertical)", () => {
    const y = linearScale([0, 100], [200, 0]);
    expect(y(0)).toBe(200);
    expect(y(50)).toBe(100);
    expect(y(100)).toBe(0);
  });

  it("divide o intervalo em faixas iguais e acha a faixa de uma posição", () => {
    const band = bandScale(4, [0, 400], 0.5);
    expect(band.step).toBe(100);
    expect(band.bandwidth).toBe(50);
    expect(band.start(0)).toBe(25);
    expect(band.center(3)).toBe(350);
    expect(band.indexAt(-10)).toBe(0);
    expect(band.indexAt(199)).toBe(1);
    expect(band.indexAt(999)).toBe(3);
  });

  it("espaça os rótulos que não cabem na faixa", () => {
    expect(labelStride(30, 60)).toBe(1);
    expect(labelStride(60, 40)).toBe(2);
    expect(labelStride(60, 20)).toBe(4);
  });
});

describe("arcPath", () => {
  it("a volta inteira é desenhável e a pizza parte do centro", () => {
    expect(arcPath(50, 50, 40, 30, 0, 360)).not.toContain("NaN");
    expect(arcPath(50, 50, 40, 30, 0, 360)).toMatch(/^M50,10 A40,40 0 1 1/);
    expect(arcPath(50, 50, 40, 0, 0, 90)).toMatch(/^M50,50 L50,10/);
  });
});
