import { describe, expect, it } from "vitest";

import { colorContrast, formatColor, hsvaToRgba, parseColor, rgbaToHsva } from "./color";

describe("parseColor e formatColor", () => {
  it("lê hex curto, longo e com alfa, com ou sem cerquilha", () => {
    expect(parseColor("#1d4ed8")).toEqual({ r: 29, g: 78, b: 216, a: 1 });
    expect(parseColor("1D4ED8")).toEqual({ r: 29, g: 78, b: 216, a: 1 });
    expect(parseColor("#18f")).toEqual({ r: 17, g: 136, b: 255, a: 1 });
    expect(parseColor("#1d4ed880")?.a).toBeCloseTo(0.5, 2);
  });

  it("lê rgb e hsl com vírgulas, espaços e alfa", () => {
    expect(parseColor("rgb(29, 78, 216)")).toEqual({ r: 29, g: 78, b: 216, a: 1 });
    expect(parseColor("rgba(29, 78, 216, 0.5)")?.a).toBe(0.5);
    expect(parseColor("rgb(29 78 216 / 50%)")?.a).toBe(0.5);
    const blue = parseColor("hsl(240 100% 50%)");
    expect(blue && formatColor(blue)).toBe("#0000FF");
  });

  it("texto que não é cor devolve undefined", () => {
    for (const text of ["", "azul", "#12", "#12345", "rgb(1 2)", "oklch(0.5 0.2 250)"]) {
      expect(parseColor(text)).toBeUndefined();
    }
  });

  it("escreve nas três notações; o alfa só entra pedido e menor que 1", () => {
    const color = { r: 29, g: 78, b: 216, a: 0.5 };
    expect(formatColor(color)).toBe("#1D4ED8");
    expect(formatColor(color, "hex", { alpha: true })).toBe("#1D4ED880");
    expect(formatColor(color, "rgb", { alpha: true })).toBe("rgb(29 78 216 / 0.5)");
    expect(formatColor({ ...color, a: 1 }, "hsl", { alpha: true })).toBe("hsl(224 76% 48%)");
  });

  it("ida e volta por matiz, saturação e brilho não muda a cor", () => {
    for (const hex of ["#1D4ED8", "#FFFFFF", "#000000", "#F59E0B", "#10B981"]) {
      expect(formatColor(hsvaToRgba(rgbaToHsva(parseColor(hex)!)))).toBe(hex);
    }
  });
});

describe("colorContrast", () => {
  it("vai de 1 (iguais) a 21 (preto no branco) e aceita texto", () => {
    expect(colorContrast("#000", "#fff")).toBeCloseTo(21, 5);
    expect(colorContrast("#777", "#777")).toBe(1);
    expect(colorContrast("#1D4ED8", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(colorContrast("azul", "#fff")).toBeUndefined();
  });
});
