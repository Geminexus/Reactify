import { describe, expect, it } from "vitest";

import { breakpointQuery, responsiveEntries } from "./breakpoints";

describe("breakpointQuery", () => {
  it.each([
    ["sm", "(min-width: 40rem)"],
    ["md", "(min-width: 48rem)"],
    ["lg", "(min-width: 64rem)"],
    ["xl", "(min-width: 80rem)"],
  ] as const)("%s vira %s", (breakpoint, expected) => {
    expect(breakpointQuery(breakpoint)).toBe(expected);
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
