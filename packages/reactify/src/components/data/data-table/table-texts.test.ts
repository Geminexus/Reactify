import { describe, expect, it } from "vitest";

import { tableTextVars, tableTexts } from "./table-texts";
import { defaultMessages } from "../../../lib/messages";
import { enUSMessages } from "../../../lib/messages/en-US";

const base = { page: 1, pageRowCount: 10, total: 40, pageCount: 4, selected: 0 };

const stateOf = (page: number, filters: Record<string, unknown> = {}) => ({
  page,
  pageSize: 10,
  filters,
});

describe("tableTextVars", () => {
  it("conta só os filtros com valor", () => {
    const filters = { name: "ca", tags: ["a"], status: "", empty: [], none: null, off: false };
    expect(tableTextVars({ ...base, state: stateOf(1, filters) }).filters).toBe(2);
  });

  it("o intervalo da última página termina no total", () => {
    const vars = tableTextVars({ ...base, state: stateOf(4) });
    expect([vars.from, vars.to]).toEqual([31, 40]);
  });
});

describe("tableTexts", () => {
  const texts = (
    messages: typeof defaultMessages,
    patch: Partial<typeof base>,
    filters: Record<string, unknown> = {},
  ) => {
    const merged = { ...base, ...patch };
    const vars = tableTextVars({ ...merged, state: stateOf(merged.page, filters) });
    return tableTexts(undefined, vars, messages);
  };

  it("um item, sem filtro, no singular", () => {
    expect(texts(defaultMessages, { total: 1, pageRowCount: 1 }).summary).toBe("1 item");
  });

  it("um filtro no singular, em pt-BR e em en-US", () => {
    expect(texts(defaultMessages, {}, { name: "ca" }).summary).toBe("40 itens · 1 filtro");
    expect(texts(enUSMessages, {}, { name: "ca" }).summary).toBe("40 items · 1 filter");
  });

  it("milhar com o separador do idioma", () => {
    expect(texts(defaultMessages, { total: 1234 }).summary).toBe("1.234 itens");
    expect(texts(enUSMessages, { total: 1234 }).summary).toBe("1,234 items");
  });

  it("o intervalo da última página sai no rodapé", () => {
    expect(texts(defaultMessages, { page: 4 }).pageInfo).toBe("31–40 de 40");
  });
});
