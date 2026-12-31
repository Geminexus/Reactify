import { describe, expect, it } from "vitest";

import { dateRangePreset, dateRangePresetIds } from "./date-presets";

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

describe("dateRangePreset", () => {
  // Com hora no meio do dia: as pontas saem à meia-noite local.
  const today = new Date(2026, 2, 15, 14, 30);

  it("conta os últimos dias com hoje incluído", () => {
    expect(dateRangePreset("today", today)).toEqual({
      from: day(2026, 3, 15),
      to: day(2026, 3, 15),
    });
    expect(dateRangePreset("yesterday", today)).toEqual({
      from: day(2026, 3, 14),
      to: day(2026, 3, 14),
    });
    expect(dateRangePreset("last7Days", today)).toEqual({
      from: day(2026, 3, 9),
      to: day(2026, 3, 15),
    });
    expect(dateRangePreset("last30Days", today)).toEqual({
      from: day(2026, 2, 14),
      to: day(2026, 3, 15),
    });
  });

  it("fecha o mês e o ano de calendário, inclusive na virada do ano e em fevereiro", () => {
    expect(dateRangePreset("thisMonth", today)).toEqual({
      from: day(2026, 3, 1),
      to: day(2026, 3, 31),
    });
    expect(dateRangePreset("lastMonth", today)).toEqual({
      from: day(2026, 2, 1),
      to: day(2026, 2, 28),
    });
    expect(dateRangePreset("lastMonth", day(2026, 1, 10))).toEqual({
      from: day(2025, 12, 1),
      to: day(2025, 12, 31),
    });
    expect(dateRangePreset("thisMonth", day(2028, 2, 3)).to).toEqual(day(2028, 2, 29));
    expect(dateRangePreset("thisYear", today)).toEqual({
      from: day(2026, 1, 1),
      to: day(2026, 12, 31),
    });
  });

  it("todo período da lista sai em ordem e à meia-noite", () => {
    for (const id of dateRangePresetIds) {
      const { from, to } = dateRangePreset(id, today);
      expect(from.getTime()).toBeLessThanOrEqual(to.getTime());
      expect([from.getHours(), to.getHours()]).toEqual([0, 0]);
    }
  });

  it("período que não existe falha dizendo quais existem", () => {
    // @ts-expect-error uso inválido de propósito.
    expect(() => dateRangePreset("thisWeek", today)).toThrow(/last7Days/);
  });
});
