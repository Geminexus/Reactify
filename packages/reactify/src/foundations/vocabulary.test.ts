import { describe, expect, it } from "vitest";

import { isKitTone, surfaceProps } from "./vocabulary";

describe("vocabulário comum de props", () => {
  it("reconhece os tons do kit e recusa cor livre", () => {
    expect(isKitTone("progress")).toBe(true);
    expect(isKitTone("destructive")).toBe(true);
    expect(isKitTone("#ff0000")).toBe(false);
    expect(isKitTone("Primary")).toBe(false);
  });

  it("cor livre passa o valor pela variável --kit-color", () => {
    expect(surfaceProps("tonal", "#3366ff").style).toEqual({ "--kit-color": "#3366ff" });
  });

  it("tom do kit não precisa de variável", () => {
    expect(surfaceProps("flat", "success").style).toBeUndefined();
  });

  it("cor livre de baixo contraste ou inválida não quebra: só vira variável", () => {
    const lowContrast = surfaceProps("flat", "#fff");
    expect(lowContrast.style).toEqual({ "--kit-color": "#fff" });

    const invalid = surfaceProps("outlined", "not-a-color");
    expect(invalid.style).toEqual({ "--kit-color": "not-a-color" });
  });
});
