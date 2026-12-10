import { describe, expect, it, vi } from "vitest";

import {
  densityClass,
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

  it("solo é o fundo neutro sem borda, com o tom só no texto", () => {
    const classes = surfaceProps("solo", "success").className.split(" ");
    expect(classes).toContain("bg-muted");
    expect(classes).toContain("text-state-success-foreground");
    expect(classes.some((name) => name.startsWith("border-"))).toBe(false);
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

describe("densityClass por breakpoint", () => {
  it("valor simples dá a classe da densidade; sem valor, a da subárvore", () => {
    expect(densityClass("compact", "row")).toBe("py-(--density-compact-row-padding-y)");
    expect(densityClass(undefined, "block")).toBe("p-(--density-block-padding)");
  });

  it("objeto vira uma classe por breakpoint, da tela ou do contêiner", () => {
    const value = { base: "compact", md: "comfortable" } as const;
    expect(densityClass(value, "row")).toBe(
      "py-(--density-compact-row-padding-y) md:py-(--density-comfortable-row-padding-y)",
    );
    expect(densityClass(value, "row", { scope: "container" })).toBe(
      "py-(--density-compact-row-padding-y) @kit-md:py-(--density-comfortable-row-padding-y)",
    );
  });

  it("objeto sem `base`: abaixo do primeiro breakpoint vale o padrão", () => {
    // Sem isso, `{ lg: "compact" }` tiraria o espaçamento abaixo de `lg`.
    expect(densityClass({ lg: "compact" }, "row")).toBe(
      "py-(--density-row-padding-y) lg:py-(--density-compact-row-padding-y)",
    );
    expect(densityClass({ md: "compact" }, "control", { scope: "container" })).toMatch(
      /^h-\(--density-control-height\) .*@kit-md:h-8/,
    );
  });

  it("`mobile` vale abaixo do breakpoint de celular e, acima, a densidade da subárvore", () => {
    expect(densityClass({ mobile: "compact" }, "field")).toBe(
      "min-h-(--density-compact-field-height) md:min-h-(--density-field-height)",
    );
    expect(densityClass({ mobile: "compact" }, "block", { mobileBreakpoint: "lg" })).toBe(
      "p-(--density-compact-block-padding) lg:p-(--density-block-padding)",
    );
    // A escala `control` também lê a subárvore: altura, respiro e texto.
    expect(densityClass({ mobile: "compact" }, "control")).toBe(
      "h-8 px-3 md:h-(--density-control-height) md:px-(--density-control-padding-x) " +
        "md:aspect-auto md:text-(length:--density-control-font-size) " +
        "md:leading-(--density-control-line-height) md:font-(--density-control-font-weight)",
    );
    // No contêiner, `mobile` segue a tela (o aparelho), não o contêiner.
    expect(densityClass({ mobile: "compact" }, "row", { scope: "container" })).toBe(
      "py-(--density-compact-row-padding-y) md:py-(--density-row-padding-y)",
    );
    // Com o padrão da peça dado, ele vale acima do breakpoint de celular.
    expect(densityClass({ mobile: "compact" }, "row", { fallback: "comfortable" })).toBe(
      "py-(--density-compact-row-padding-y) md:py-(--density-comfortable-row-padding-y)",
    );
  });
});
