import { describe, expect, it } from "vitest";

import { mobileQuery } from "./use-mobile";
import { breakpointQuery, kitBreakpoints } from "../lib/breakpoints";

describe("mobileQuery", () => {
  it.each(kitBreakpoints)("é a negação exata da consulta de breakpointQuery (%s)", (breakpoint) => {
    expect(mobileQuery(breakpoint)).toBe(`not all and ${breakpointQuery(breakpoint)}`);
  });

  it("o padrão é o corte md", () => {
    expect(mobileQuery()).toBe(mobileQuery("md"));
  });
});
