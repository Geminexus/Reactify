import { describe, expect, it } from "vitest";

import { dateInputFormat, formatDateInput, parseDateInput } from "./date-input";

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
