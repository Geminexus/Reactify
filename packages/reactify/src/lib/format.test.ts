import { describe, expect, it } from "vitest";

import { formatBytes, formatCount, formatDate } from "./format";

describe("formatDate", () => {
  it("data sem hora não muda de dia pelo fuso", () => {
    expect(formatDate("2026-03-09", "date")).toBe("09/03/2026");
  });

  it("hora e data com hora", () => {
    const value = new Date(2026, 2, 9, 14, 5);
    expect(formatDate(value, "time")).toBe("14:05");
    expect(formatDate(value, "datetime")).toBe("09/03/2026, 14:05");
  });

  it("texto que não é data vira undefined", () => {
    expect(formatDate("ontem", "date")).toBeUndefined();
  });
});

describe("formatBytes", () => {
  it.each([
    [512, "512 B"],
    [839_680, "820 KB"],
    [1_258_291, "1,2 MB"],
  ])("%d bytes → %s", (bytes, text) => {
    expect(formatBytes(bytes)).toBe(text);
  });
});

describe("formatCount", () => {
  it("separa milhar em pt-BR", () => {
    expect(formatCount(48210)).toBe("48.210");
  });
});
