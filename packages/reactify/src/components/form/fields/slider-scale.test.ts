import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveScale, scaleConverter, SCALE_POSITIONS } from "./slider-scale";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("escala do slider", () => {
  it("linear ou ausente não converte nada", () => {
    expect(resolveScale(undefined, 0, 100, "preco")).toBeNull();
    expect(resolveScale("linear", 0, 100, "preco")).toBeNull();
  });

  it("na logarítmica, cada terço da régua multiplica o valor pela mesma razão", () => {
    const scale = resolveScale("log", 1, 1000, "preco");
    if (!scale) throw new Error("escala esperada");
    const { toValue, toPosition } = scaleConverter(scale, 1, 1000, 1);
    expect(toValue(0)).toBe(1);
    expect(toValue(SCALE_POSITIONS / 3)).toBe(10);
    expect(toValue((SCALE_POSITIONS * 2) / 3)).toBe(100);
    expect(toValue(SCALE_POSITIONS)).toBe(1000);
    // O meio da régua não é o meio da faixa.
    expect(toValue(SCALE_POSITIONS / 2)).toBe(32);
    expect(toPosition(100)).toBe(667);
  });

  it("o valor sai arredondado ao passo e preso à faixa", () => {
    const scale = resolveScale("log", 10, 10000, "preco");
    if (!scale) throw new Error("escala esperada");
    const { toValue, toPosition } = scaleConverter(scale, 10, 10000, 10);
    expect(toValue(SCALE_POSITIONS / 2) % 10).toBe(0);
    expect(toValue(-50)).toBe(10);
    expect(toValue(SCALE_POSITIONS * 2)).toBe(10000);
    expect(toPosition(5)).toBe(0);
    expect(toPosition(99999)).toBe(SCALE_POSITIONS);
  });

  it("passo decimal não deixa resto de ponto flutuante", () => {
    const { toValue } = scaleConverter(
      { toValue: (p) => p * 3, toPosition: (v) => v / 3 },
      0,
      3,
      0.1,
    );
    expect(toValue(100)).toBe(0.3);
  });

  it("log com mínimo em zero avisa em dev e fica linear", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(resolveScale("log", 0, 100, "volume")).toBeNull();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("maior que zero"));
  });
});
