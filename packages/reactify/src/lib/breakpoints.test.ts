import { afterEach, describe, expect, it, vi } from "vitest";

import breakpointsCss from "../foundations/breakpoints.css?raw";
import {
  breakpointQuery,
  composeMobile,
  containerLengthPx,
  kitBreakpoints,
  normalizeResponsive,
  resetBreakpointsForTest,
  resolveResponsive,
  responsiveEntries,
} from "./breakpoints";

afterEach(() => {
  document.documentElement.style.removeProperty("--breakpoint-md");
  resetBreakpointsForTest();
});

describe("breakpointQuery", () => {
  it.each([
    ["sm", "(min-width: 40rem)"],
    ["md", "(min-width: 48rem)"],
    ["lg", "(min-width: 64rem)"],
    ["xl", "(min-width: 80rem)"],
  ] as const)("%s vira %s", (breakpoint, expected) => {
    expect(breakpointQuery(breakpoint)).toBe(expected);
  });

  it("os breakpoints vêm da variável do :root e, sem ela, de BREAKPOINT_REM", () => {
    document.documentElement.style.setProperty("--breakpoint-md", "50rem");
    resetBreakpointsForTest();
    expect(breakpointQuery("md")).toBe("(min-width: 50rem)");

    document.documentElement.style.removeProperty("--breakpoint-md");
    resetBreakpointsForTest();
    expect(breakpointQuery("md")).toBe("(min-width: 48rem)");
  });

  it("BREAKPOINT_REM bate com o breakpoints.css", () => {
    // Sem o CSS no jsdom, o `breakpointQuery` sai da constante.
    for (const breakpoint of kitBreakpoints) {
      const query = breakpointQuery(breakpoint);
      const value = query.slice("(min-width: ".length, -1);
      expect(breakpointsCss).toContain(`--breakpoint-${breakpoint}: ${value};`);
      expect(breakpointsCss).toContain(`--container-kit-${breakpoint}: ${value};`);
    }
  });
});

describe("containerLengthPx", () => {
  afterEach(() => {
    document.documentElement.style.removeProperty("--container-2xl");
    document.documentElement.style.removeProperty("font-size");
  });

  it("lê a variável do tema e converte o rem pelo font-size do html; sem ela, o padrão", () => {
    document.documentElement.style.setProperty("font-size", "20px");
    expect(containerLengthPx("2xl", 42)).toBe(840);

    document.documentElement.style.setProperty("--container-2xl", "30rem");
    resetBreakpointsForTest();
    expect(containerLengthPx("2xl", 42)).toBe(600);

    document.documentElement.style.setProperty("--container-2xl", "500px");
    resetBreakpointsForTest();
    expect(containerLengthPx("2xl", 42)).toBe(500);
  });
});

describe("resolveResponsive", () => {
  it("resolveResponsive cai no maior breakpoint definido até o atual", () => {
    const columns = { base: 1, md: 3 };
    expect(resolveResponsive(columns, "base")).toBe(1);
    expect(resolveResponsive(columns, "sm")).toBe(1);
    expect(resolveResponsive(columns, "lg")).toBe(3);
    expect(resolveResponsive({ md: 3 }, "sm")).toBeUndefined();
    expect(resolveResponsive("row", "xl")).toBe("row");
  });

  it("`mobile` vale abaixo do mobileBreakpoint e, acima, o fallback", () => {
    const options = { mobileBreakpoint: "lg", fallback: "md" } as const;
    expect(resolveResponsive({ mobile: "sm" }, "md", options)).toBe("sm");
    expect(resolveResponsive({ mobile: "sm" }, "lg", options)).toBe("md");
    // Sem fallback, acima do breakpoint fica sem valor: vale o padrão da peça.
    expect(resolveResponsive({ mobile: "sm" }, "xl")).toBeUndefined();
    expect(resolveResponsive({ mobile: "sm" }, "sm")).toBe("sm");
  });
});

// Regra única da precedência: o valor local vence inteiro; só `{ mobile: v }`
// compõe com o padrão em vigor (o dado e, sem ele, o da peça).
describe("composeMobile", () => {
  it.each<[string, unknown, unknown, unknown, unknown]>([
    [
      "local por breakpoint vence inteiro",
      { base: "md" },
      { base: "sm", lg: "lg" },
      "md",
      { base: "md" },
    ],
    ["valor simples vence inteiro", "lg", { base: "sm" }, "md", "lg"],
    ["mobile sem padrão volta como veio", { mobile: "sm" }, undefined, "md", { mobile: "sm" }],
    ["mobile sobre padrão simples", { mobile: true }, false, false, { base: true, md: false }],
    [
      "mobile sobre padrão por breakpoint",
      { mobile: "icon" },
      { base: "sm", lg: "lg" },
      "md",
      { base: "icon", md: "sm", lg: "lg" },
    ],
    [
      "padrão sem valor no breakpoint de celular usa o da peça ali",
      { mobile: true },
      { lg: true },
      false,
      { base: true, md: false, lg: true },
    ],
    [
      "sem padrão da peça nem valor ali, o local fica",
      { mobile: 1 },
      { lg: 3 },
      undefined,
      { mobile: 1 },
    ],
  ])("%s", (_, value, fallback, pieceDefault, expected) => {
    expect(composeMobile(value, fallback, "md", pieceDefault)).toEqual(expected);
  });
});

describe("normalizeResponsive", () => {
  afterEach(() => vi.restoreAllMocks());

  it("`mobile` vira a base e o fallback no mobileBreakpoint", () => {
    expect(normalizeResponsive({ mobile: true }, "md", false)).toEqual({ base: true, md: false });
    expect(normalizeResponsive({ mobile: true }, "lg", false)).toEqual({ base: true, lg: false });
  });

  it("valor sem `mobile` passa como veio", () => {
    const value = { base: 1, md: 2 };
    expect(normalizeResponsive(value, "md")).toBe(value);
    expect(normalizeResponsive(3, "md")).toBe(3);
  });

  it("`mobile` misturado a outro breakpoint avisa em dev e é ignorado", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(normalizeResponsive({ mobile: 1, sm: 2 }, "md")).toEqual({ sm: 2 });
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`mobile`"));
  });

  it("`mobile` sem fallback avisa em dev e vale em todo breakpoint", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(normalizeResponsive({ mobile: "x" }, "md")).toEqual({ base: "x" });
    expect(error).toHaveBeenCalledWith(expect.stringContaining("fallback"));
  });

  it("o aviso começa pela origem dada em `label`", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    responsiveEntries({ mobile: "a", lg: "b" }, { label: "Stack.direction" });
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Stack\.direction: /));
  });
});

describe("responsiveEntries", () => {
  it("valor simples vira só a base", () => {
    expect(responsiveEntries("row")).toEqual([["base", "row"]]);
  });

  it("objeto sai na ordem base, sm, md, lg, xl", () => {
    expect(responsiveEntries({ md: "row", base: "column" })).toEqual([
      ["base", "column"],
      ["md", "row"],
    ]);
  });

  it("ignora chaves indefinidas", () => {
    expect(responsiveEntries({ xl: 3, sm: undefined, lg: 2 })).toEqual([
      ["lg", 2],
      ["xl", 3],
    ]);
  });

  it("indefinido vira lista vazia", () => {
    expect(responsiveEntries(undefined)).toEqual([]);
  });
});
