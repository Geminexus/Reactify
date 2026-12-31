import { describe, expect, it } from "vitest";

import {
  isoWeekOf,
  isYearValue,
  monthRange,
  parseMonthValue,
  parseWeekValue,
  toMonthValue,
  toWeekValue,
  weekRange,
  yearRange,
} from "./period";

const day = (date: Date | undefined) =>
  date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : undefined;

describe("mês", () => {
  it("lê e escreve o mês no formato do ISO", () => {
    expect(parseMonthValue("2026-12")).toEqual({ year: 2026, month: 12 });
    expect(toMonthValue(new Date(2026, 11, 31, 23, 59))).toBe("2026-12");
    expect(toMonthValue(new Date(2026, 0, 1))).toBe("2026-01");
  });

  it("recusa o que não é um mês", () => {
    for (const value of ["2026-13", "2026-00", "12/2026", "2026-1", "", undefined, 202612]) {
      expect(parseMonthValue(value)).toBeUndefined();
    }
  });

  it("o intervalo vai do primeiro ao último dia, com fevereiro bissexto", () => {
    expect(day(monthRange("2026-02")?.from)).toBe("2026-02-01");
    expect(day(monthRange("2026-02")?.to)).toBe("2026-02-28");
    expect(day(monthRange("2028-02")?.to)).toBe("2028-02-29");
    expect(day(monthRange("2026-12")?.to)).toBe("2026-12-31");
    expect(monthRange("2026-13")).toBeUndefined();
  });
});

describe("semana ISO", () => {
  it("a virada do ano segue a quinta-feira da semana", () => {
    // 2026 começa numa quinta: tem 53 semanas.
    expect(isoWeekOf(new Date(2026, 11, 31))).toEqual({ year: 2026, week: 53 });
    expect(toWeekValue(new Date(2027, 0, 3))).toBe("2026-W53");
    expect(toWeekValue(new Date(2027, 0, 4))).toBe("2027-W01");
    // 30 de dezembro de 2024 é segunda: já é a semana 1 de 2025.
    expect(toWeekValue(new Date(2024, 11, 30))).toBe("2025-W01");
    expect(toWeekValue(new Date(2026, 0, 1))).toBe("2026-W01");
    // 1º de janeiro de 2027 é sexta: ainda a última semana de 2026.
    expect(toWeekValue(new Date(2027, 0, 1))).toBe("2026-W53");
  });

  it("o intervalo vai de segunda a domingo", () => {
    const range = weekRange("2026-W53");
    expect(day(range?.from)).toBe("2026-12-28");
    expect(day(range?.to)).toBe("2027-01-03");
    expect(range?.from.getDay()).toBe(1);
    expect(day(weekRange("2025-W01")?.from)).toBe("2024-12-30");
  });

  it("a ida e a volta dão a mesma semana em todo dia de quatro anos", () => {
    const cursor = new Date(2024, 0, 1);
    while (cursor.getFullYear() < 2028) {
      const value = toWeekValue(cursor);
      const range = weekRange(value);
      expect(range && cursor >= range.from && cursor <= range.to, value).toBe(true);
      cursor.setDate(cursor.getDate() + 1);
    }
  });

  it("recusa a semana que não existe", () => {
    // 2025 tem 52 semanas.
    expect(parseWeekValue("2025-W53")).toBeUndefined();
    expect(parseWeekValue("2026-W53")).toEqual({ year: 2026, week: 53 });
    for (const value of ["2026-W00", "2026-W54", "2026-53", "2026-W5", "", undefined]) {
      expect(parseWeekValue(value)).toBeUndefined();
    }
    expect(weekRange("2025-W53")).toBeUndefined();
  });
});

describe("ano", () => {
  it("o ano é um inteiro de quatro algarismos", () => {
    expect(isYearValue(2026)).toBe(true);
    for (const value of [999, 10000, 2026.5, "2026", undefined, Number.NaN]) {
      expect(isYearValue(value)).toBe(false);
    }
  });

  it("o intervalo vai de 1º de janeiro a 31 de dezembro", () => {
    expect(day(yearRange(2026)?.from)).toBe("2026-01-01");
    expect(day(yearRange(2026)?.to)).toBe("2026-12-31");
    expect(yearRange(26)).toBeUndefined();
  });
});
