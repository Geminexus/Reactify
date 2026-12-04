import { describe, expect, it, vi } from "vitest";

import {
  isKitTone,
  roundedClass,
  roundedTopClass,
  surfaceProps,
  type KitColor,
} from "./vocabulary";

describe("vocabulário comum de props", () => {
  it("KitColor aceita tom e formatos CSS, e recusa nome solto", () => {
    const valid: KitColor[] = ["primary", "#3366ff", "oklch(0.5 0.1 200)", "var(--x)"];
    // @ts-expect-error nome de outra lib não é tom do kit
    const error: KitColor = "error";
    // @ts-expect-error nome de cor CSS solto não é aceito
    const red: KitColor = "red";
    expect([valid, error, red]).toBeDefined();
  });

  it("raio none vira classe reta", () => {
    expect(roundedClass("none")).toBe("rounded-none");
    expect(roundedTopClass("none")).toBe("rounded-t-none");
  });

  it("cor livre fora dos formatos avisa uma vez com os tons aceitos", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    surfaceProps("flat", "red" as KitColor);
    surfaceProps("flat", "red" as KitColor);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toContain("primary");
    spy.mockRestore();
  });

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

    const invalid = surfaceProps("outlined", "not-a-color" as KitColor);
    expect(invalid.style).toEqual({ "--kit-color": "not-a-color" });
  });
});
