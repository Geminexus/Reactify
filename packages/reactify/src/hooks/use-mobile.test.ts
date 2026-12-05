import { afterEach, describe, expect, it } from "vitest";

import { mobileQuery } from "./use-mobile";
import { breakpointQuery, kitBreakpoints, resetBreakpointsForTest } from "../lib/breakpoints";

afterEach(() => {
  document.documentElement.style.removeProperty("--breakpoint-md");
  resetBreakpointsForTest();
});

describe("mobileQuery", () => {
  // Primeiro do arquivo: nada leu os breakpoints ainda, salvo o load dos módulos.
  it("carregar o módulo não lê os breakpoints: o :root posto depois ainda vale", () => {
    document.documentElement.style.setProperty("--breakpoint-md", "50rem");
    expect(breakpointQuery("md")).toBe("(min-width: 50rem)");
    expect(mobileQuery("md")).toBe("not all and (min-width: 50rem)");
  });

  it.each(kitBreakpoints)("é a negação exata da consulta de breakpointQuery (%s)", (breakpoint) => {
    expect(mobileQuery(breakpoint)).toBe(`not all and ${breakpointQuery(breakpoint)}`);
  });

  it("o padrão é o breakpoint md", () => {
    expect(mobileQuery()).toBe(mobileQuery("md"));
  });
});
