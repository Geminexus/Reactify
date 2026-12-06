import { describe, expect, it } from "vitest";

import { frameQuery, usageValuesOf } from "./frame-query";

describe("frameQuery", () => {
  it("lê o tema e o idioma do exemplo sozinho e do Uso no iframe", () => {
    expect(frameQuery("/_exemplo/button-acoes", "?tema=dark&lang=pt-BR")).toEqual({
      theme: "dark",
      locale: "pt-BR",
    });
    expect(frameQuery("/_uso/app-shell/", "?tema=light&lang=pt-BR")).toEqual({
      theme: "light",
      locale: "pt-BR",
    });
  });

  it("ignora tema e idioma fora das opções e as outras páginas", () => {
    expect(frameQuery("/_uso/drawer/", "?tema=azul&lang=xx")).toEqual({
      theme: undefined,
      locale: undefined,
    });
    expect(frameQuery("/componentes/app-shell", "?tema=dark&lang=en")).toEqual({});
  });
});

describe("usageValuesOf", () => {
  it("aceita os valores dos controles do Uso da página pedida", () => {
    const message = {
      type: "reactify-usage-values",
      slug: "drawer",
      values: { mode: "rail", defaultOpen: true },
    };
    expect(usageValuesOf(message, "drawer")).toEqual({ mode: "rail", defaultOpen: true });
  });

  it("recusa mensagem de outro tipo, de outra página ou com valor que não é controle", () => {
    expect(usageValuesOf({ type: "reactify-example-height", slug: "drawer" }, "drawer")).toBe(
      undefined,
    );
    expect(
      usageValuesOf({ type: "reactify-usage-values", slug: "app-shell", values: {} }, "drawer"),
    ).toBe(undefined);
    expect(
      usageValuesOf(
        { type: "reactify-usage-values", slug: "drawer", values: { mode: { x: 1 } } },
        "drawer",
      ),
    ).toBe(undefined);
    expect(usageValuesOf(null, "drawer")).toBe(undefined);
  });
});
