import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { composeMobile } from "./breakpoints";
import { KitProvider } from "./kit-provider";
import {
  hideClass,
  responsiveClasses,
  useResponsiveClasses,
  type ResponsiveTable,
} from "./responsive-classes";
import { ResponsiveScopeProvider, useResponsiveScope } from "./responsive-scope";

// Tabela de exemplo, no formato que uma peça declara (a largura do `block`).
const blockTables: { screen: ResponsiveTable<boolean>; container: ResponsiveTable<boolean> } = {
  screen: {
    base: { true: "w-full", false: "w-auto" },
    sm: { true: "sm:w-full", false: "sm:w-auto" },
    md: { true: "md:w-full", false: "md:w-auto" },
    lg: { true: "lg:w-full", false: "lg:w-auto" },
    xl: { true: "xl:w-full", false: "xl:w-auto" },
  },
  container: {
    base: { true: "w-full", false: "w-auto" },
    sm: { true: "@kit-sm:w-full", false: "@kit-sm:w-auto" },
    md: { true: "@kit-md:w-full", false: "@kit-md:w-auto" },
    lg: { true: "@kit-lg:w-full", false: "@kit-lg:w-auto" },
    xl: { true: "@kit-xl:w-full", false: "@kit-xl:w-auto" },
  },
};

describe("responsiveClasses", () => {
  it("dá a classe de cada breakpoint, da tabela da tela", () => {
    expect(responsiveClasses({ base: true, sm: false }, blockTables)).toBe("w-full sm:w-auto");
  });

  it("no escopo de contêiner, usa a tabela `@kit-`", () => {
    expect(responsiveClasses({ base: true, sm: false }, blockTables, { scope: "container" })).toBe(
      "w-full @kit-sm:w-auto",
    );
  });

  it("valor simples dá só a base; `undefined`, nada", () => {
    expect(responsiveClasses(true, blockTables)).toBe("w-full");
    expect(responsiveClasses(undefined, blockTables)).toBe("");
  });

  it("valor fora da tabela avisa em dev com a origem e não dá classe", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const value = { base: true, md: "talvez" } as never;
    expect(responsiveClasses(value, blockTables, { label: "Button.block" })).toBe("w-full");
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Button\.block: "talvez" .*`md`/));
    error.mockRestore();
  });

  it("`mobile` segue o mobileBreakpoint, com o fallback acima dele", () => {
    expect(
      responsiveClasses({ mobile: true }, blockTables, { mobileBreakpoint: "lg", fallback: false }),
    ).toBe("w-full lg:w-auto");
  });

  it.each([
    ["screen", "w-auto lg:w-full"],
    ["container", "w-auto @kit-lg:w-full"],
  ] as const)(
    "objeto sem `base` (%s): abaixo do primeiro breakpoint vale o fallback",
    (scope, expected) => {
      expect(responsiveClasses({ lg: true }, blockTables, { scope, fallback: false })).toBe(
        expected,
      );
    },
  );
});

describe("hideClass", () => {
  it('`"md"` é o mesmo que `{ md: true }`', () => {
    expect(hideClass("md")).toBe("md:hidden");
    expect(hideClass({ md: true })).toBe("md:hidden");
  });

  it("`true` esconde sempre; `false` e `undefined`, nada", () => {
    expect(hideClass(true)).toBe("hidden");
    expect(hideClass(false)).toBe("");
    expect(hideClass(undefined)).toBe("");
  });

  it("objeto sem valor não esconde", () => {
    expect(hideClass({})).toBe("");
    expect(hideClass({ mobile: undefined })).toBe("");
    expect(hideClass({ md: undefined })).toBe("");
  });

  it("texto fora dos breakpoints avisa em dev com a origem e não esconde", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(hideClass("tablet" as never, { label: "Card.hide" })).toBe("");
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Card\.hide: .*"tablet"/));
    error.mockRestore();
  });

  it("chave fora dos breakpoints no objeto avisa em dev com a origem e é ignorada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(hideClass({ tablet: true } as never, { label: "Chip.hide" })).toBe("");
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Chip\.hide: .*`tablet`/));
    // As chaves válidas do mesmo objeto seguem valendo.
    expect(hideClass({ tablet: true, lg: true } as never, { label: "Chip.hide" })).toBe(
      "lg:hidden",
    );
    error.mockRestore();
  });

  it("o aviso de `mobile` misturado diz a origem", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(hideClass({ mobile: true, lg: true }, { label: "Button.hide" })).toBe("lg:hidden");
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Button\.hide: /));
    error.mockRestore();
  });

  it('`"mobile"` esconde abaixo do mobileBreakpoint, sem restaurar o display acima', () => {
    expect(hideClass("mobile")).toBe("max-md:hidden");
    expect(hideClass("mobile", { mobileBreakpoint: "lg" })).toBe("max-lg:hidden");
    expect(hideClass({ mobile: true }, { mobileBreakpoint: "sm" })).toBe("max-sm:hidden");
  });

  it("uma faixa vira variantes de mínimo e máximo", () => {
    expect(hideClass({ base: true, md: false })).toBe("max-md:hidden");
    expect(hideClass({ sm: true, lg: false })).toBe("sm:max-lg:hidden");
    expect(hideClass({ base: true, sm: false, lg: true })).toBe("max-sm:hidden lg:hidden");
    // Repetir o mesmo valor não abre faixa nova.
    expect(hideClass({ sm: true, md: true, xl: false })).toBe("sm:max-xl:hidden");
  });

  it("no escopo de contêiner, usa as variantes `@kit-` e `@max-kit-`; `mobile` segue a tela", () => {
    const container = { scope: "container" } as const;
    expect(hideClass("md", container)).toBe("@kit-md:hidden");
    // `mobile` é o aparelho: segue a tela em qualquer escopo.
    expect(hideClass("mobile", container)).toBe("max-md:hidden");
    expect(hideClass({ mobile: true }, { ...container, mobileBreakpoint: "lg" })).toBe(
      "max-lg:hidden",
    );
    expect(hideClass({ sm: true, lg: false }, container)).toBe("@kit-sm:@max-kit-lg:hidden");
    expect(hideClass(true, container)).toBe("hidden");
  });
});

describe("escopo de breakpoint", () => {
  function wrapper(scope: "screen" | "container", extra?: { breakpointsOf?: "screen" }) {
    return function Wrapper({ children }: { children: ReactNode }) {
      return (
        <KitProvider display={{ mobileBreakpoint: "lg" }}>
          <ResponsiveScopeProvider scope={scope} {...extra}>
            {children}
          </ResponsiveScopeProvider>
        </KitProvider>
      );
    };
  }

  it("sem provider, o escopo é a tela", () => {
    expect(renderHook(() => useResponsiveScope()).result.current).toBe("screen");
  });

  it('`breakpointsOf="screen"` volta à tela dentro de um contêiner', () => {
    expect(
      renderHook(() => useResponsiveScope(), {
        wrapper: wrapper("container", { breakpointsOf: "screen" }),
      }).result.current,
    ).toBe("screen");
  });

  it("useResponsiveClasses lê o escopo e o mobileBreakpoint do contexto", () => {
    const { result } = renderHook(
      () => useResponsiveClasses({ base: true, sm: false }, blockTables),
      {
        wrapper: wrapper("container"),
      },
    );
    expect(result.current).toBe("w-full @kit-sm:w-auto");
  });

  it("no contêiner, `mobile` segue a tela; os outros breakpoints, o contêiner", () => {
    const { result } = renderHook(
      () => useResponsiveClasses({ mobile: true }, blockTables, false),
      { wrapper: wrapper("container") },
    );
    expect(result.current).toBe("w-full lg:w-auto");
    // Composto com um padrão por breakpoint: a base e o celular pela tela, o resto pelo contêiner.
    const composed = composeMobile({ mobile: true }, { xl: true }, "lg", false);
    expect(responsiveClasses(composed, blockTables, { scope: "container", fallback: false })).toBe(
      "w-full lg:w-auto @kit-xl:w-full",
    );
  });
});
