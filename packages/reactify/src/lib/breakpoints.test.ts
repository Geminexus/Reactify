import { afterEach, describe, expect, it } from "vitest";

import breakpointsCss from "../foundations/breakpoints.css?raw";
import {
  breakpointQuery,
  kitBreakpoints,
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

describe("resolveResponsive", () => {
  it("resolveResponsive cai no maior breakpoint definido até o atual", () => {
    const columns = { base: 1, md: 3 };
    expect(resolveResponsive(columns, "base")).toBe(1);
    expect(resolveResponsive(columns, "sm")).toBe(1);
    expect(resolveResponsive(columns, "lg")).toBe(3);
    expect(resolveResponsive({ md: 3 }, "sm")).toBeUndefined();
    expect(resolveResponsive("row", "xl")).toBe("row");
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
