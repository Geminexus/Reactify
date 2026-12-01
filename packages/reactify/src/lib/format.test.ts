import { describe, expect, it } from "vitest";

import {
  dateInputFormat,
  formatBytes,
  formatCount,
  formatDate,
  formatDateInput,
  parseDateInput,
} from "./format";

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

  it("segue o locale pedido", () => {
    expect(formatBytes(1_258_291, "en-US")).toBe("1.2 MB");
    expect(formatBytes(2_048_000, "en-US")).toBe("2 MB");
  });
});

describe("formatCount", () => {
  it("separa milhar em pt-BR", () => {
    expect(formatCount(48210)).toBe("48.210");
  });
});

describe("data digitada no locale", () => {
  it.each([
    ["pt-BR", "##/##/####", "15/03/2026"],
    ["en-US", "##/##/####", "03/15/2026"],
    ["de-DE", "##.##.####", "15.03.2026"],
  ])("%s escreve e lê no próprio formato", (locale, mask, text) => {
    const format = dateInputFormat(locale);
    expect(format.mask).toBe(mask);
    expect(formatDateInput(new Date(2026, 2, 15), format)).toBe(text);
    expect(parseDateInput(text, format)).toEqual(new Date(2026, 2, 15));
  });

  it.each(["31/02/2026", "15/03/20", "15/13/2026", ""])("%j não vira data em pt-BR", (text) => {
    expect(parseDateInput(text, dateInputFormat("pt-BR"))).toBeUndefined();
  });
});
