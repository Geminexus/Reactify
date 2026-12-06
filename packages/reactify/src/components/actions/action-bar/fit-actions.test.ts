import { describe, expect, it } from "vitest";

import { fitActions, type FitItem } from "./fit-actions";

// Larguras redondas, contas à mão: primária 120, "Mais ações" 40, vão 8.
const base = { primaryWidth: 120, menuWidth: 40, gap: 8, collapseBelow: 200 } as const;

function item(id: string, width: number, extra: Partial<FitItem> = {}): FitItem {
  return { id, width, overflow: "auto", ...extra };
}

describe("fitActions", () => {
  it("tudo cabe: nada vai para o menu", () => {
    // 120 + 3 × 100 + 3 vãos (24) = 444.
    const items = [item("a", 100), item("b", 100), item("c", 100)];
    expect(fitActions({ ...base, items, available: 444 })).toEqual({
      collapsed: false,
      overflowed: [],
    });
  });

  it("sem prioridade, recolhe de trás para frente, contando o botão de Mais ações", () => {
    const items = [item("a", 100), item("b", 100), item("c", 100)];
    // Sem "c": 120 + 200 + 40 (menu) + 3 vãos (24) = 384.
    expect(fitActions({ ...base, items, available: 400 }).overflowed).toEqual(["c"]);
    // 383 não comporta 384: "b" sai também (120 + 100 + 40 + 16 = 276).
    expect(fitActions({ ...base, items, available: 383 }).overflowed).toEqual(["b", "c"]);
  });

  it("recolhe primeiro a de prioridade mais baixa; sem prioridade vem antes de qualquer número", () => {
    const items = [
      item("a", 100, { priority: 1 }),
      item("b", 100),
      item("c", 100, { priority: 2 }),
    ];
    expect(fitActions({ ...base, items, available: 400 }).overflowed).toEqual(["b"]);
    // Depois de "b", sai "c" (2) antes de "a" (1); o menu guarda a ordem original.
    expect(fitActions({ ...base, items, available: 280 }).overflowed).toEqual(["b", "c"]);
  });

  it("prioridade igual desempata pela ordem: a de trás sai antes", () => {
    const items = [item("a", 100, { priority: 2 }), item("b", 100, { priority: 2 })];
    // 120 + 200 + 2 vãos = 336; sem uma delas, 120 + 100 + 40 + 16 = 276.
    expect(fitActions({ ...base, items, available: 300 }).overflowed).toEqual(["b"]);
  });

  it("never fica à vista mesmo sem caber, e always já conta o botão de Mais ações", () => {
    const items = [
      item("a", 100, { overflow: "never" }),
      item("b", 100),
      item("c", 100, { overflow: "always" }),
    ];
    // "c" vai ao menu de saída: 120 + 100 + 100 + 40 + 3 vãos (24) = 384.
    expect(fitActions({ ...base, items, available: 384 }).overflowed).toEqual([]);
    // Sem lugar nem para "a", só "b" sai; "a" fica (a barra quebra linha).
    expect(fitActions({ ...base, items, available: 210 }).overflowed).toEqual(["b"]);
  });

  it("abaixo de collapseBelow, recolhe todas as auto de uma vez e mantém as never", () => {
    const items = [item("a", 60, { overflow: "never" }), item("b", 60), item("c", 60)];
    expect(fitActions({ ...base, items, available: 199 })).toEqual({
      collapsed: true,
      overflowed: ["b", "c"],
    });
  });

  it("com collapseBelow false, nada recolhe pela largura", () => {
    const items = [item("a", 100), item("b", 100)];
    expect(fitActions({ ...base, items, available: 10, collapseBelow: false })).toEqual({
      collapsed: false,
      overflowed: [],
    });
  });

  it("sem primária, a conta não reserva largura nem vão para ela", () => {
    // 100 + 100 + 1 vão = 208.
    const items = [item("a", 100), item("b", 100)];
    expect(fitActions({ ...base, primaryWidth: 0, items, available: 208 }).overflowed).toEqual([]);
  });
});
