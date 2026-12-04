import { afterEach, describe, expect, it, vi } from "vitest";
import { enUS, es, pt, ptBR } from "react-day-picker/locale";

import { calendarLocale } from "./calendar";

describe("calendarLocale", () => {
  afterEach(() => vi.restoreAllMocks());

  it("acha o locale exato", () => {
    expect(calendarLocale("pt-BR")).toBe(ptBR);
    expect(calendarLocale("pt-PT")).toBe(pt);
    expect(calendarLocale("en-US")).toBe(enUS);
  });

  it("cai na mesma língua: es-MX e es-ES usam o es, en-GB usa o inglês", () => {
    expect(calendarLocale("es-MX")).toBe(es);
    expect(calendarLocale("es-ES")).toBe(es);
    expect(calendarLocale("en-GB")).toBe(enUS);
  });

  it("locale desconhecido não lança: devolve o inglês e avisa uma vez", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(calendarLocale("xx-YY")).toBe(enUS);
    expect(calendarLocale("xx-YY")).toBe(enUS);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
