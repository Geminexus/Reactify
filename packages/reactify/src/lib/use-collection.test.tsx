import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KitDefaults } from "./kit-defaults";
import { useCollection } from "./use-collection";
import type { DataField } from "./collection";

interface Product {
  id: number;
  name: string;
  stock: number;
}

// 25 produtos: com 10 por página, três páginas.
const products: Product[] = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  name: `Produto ${String(index + 1).padStart(2, "0")}`,
  stock: (index * 7) % 13,
}));

describe("useCollection", () => {
  it("trocar de página não chama de novo o accessor nem o comparador", () => {
    const accessor = vi.fn((product: Product) => product.stock);
    const sort = vi.fn((a: Product, b: Product) => a.name.localeCompare(b.name));
    const fields: DataField<Product>[] = [
      { id: "stock", type: "number", accessor },
      { id: "name", sort },
    ];
    const { result } = renderHook(() =>
      useCollection(products, { fields, defaultState: { sort: { id: "stock", desc: false } } }),
    );
    expect(accessor).toHaveBeenCalledTimes(products.length);
    accessor.mockClear();

    act(() => result.current.setPage(2));

    expect(result.current.page).toBe(2);
    expect(accessor).not.toHaveBeenCalled();
    expect(sort).not.toHaveBeenCalled();
  });

  it("buscar não reordena", () => {
    const sort = vi.fn((a: Product, b: Product) => a.stock - b.stock);
    const fields: DataField<Product>[] = [{ id: "name", type: "text", sort }];
    const { result } = renderHook(() =>
      useCollection(products, { fields, defaultState: { sort: { id: "name", desc: false } } }),
    );
    sort.mockClear();

    act(() => result.current.setSearch("produto 1"));

    expect(sort).not.toHaveBeenCalled();
    expect(result.current.total).toBe(10);
    // A busca filtra a lista já ordenada: a ordem por estoque continua.
    const stocks = result.current.items.map((product) => product.stock);
    expect(stocks).toEqual([...stocks].sort((a, b) => a - b));
  });

  it("filtro, busca, ordem e tamanho voltam à página 1", () => {
    const onStateChange = vi.fn();
    const { result } = renderHook(() =>
      useCollection(products, { defaultState: { page: 3 }, onStateChange }),
    );
    expect(result.current.page).toBe(3);

    const steps = [
      () => result.current.setFilters({ name: "produto" }),
      () => result.current.setSearch("produto"),
      () => result.current.setSort({ id: "stock", desc: true }),
      () => result.current.setPageSize(5),
    ];
    for (const step of steps) {
      act(() => result.current.setPage(2));
      act(step);
      expect(result.current.state.page).toBe(1);
    }
    // O mesmo conteúdo num objeto novo não é troca: nada a avisar.
    onStateChange.mockClear();
    act(() => result.current.setFilters({ name: "produto" }));
    act(() => result.current.setSort({ id: "stock", desc: true }));
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("no modo manual, a página e a ordem vêm de fora", () => {
    const page = products.slice(20, 25);
    const { result } = renderHook(() =>
      useCollection(page, {
        manual: true,
        total: 125,
        state: { page: 30, pageSize: 5, sort: { id: "name", desc: true }, filters: {} },
        onStateChange: () => {},
      }),
    );

    expect(result.current.items).toEqual(page);
    expect(result.current.total).toBe(125);
    expect(result.current.pageCount).toBe(25);
    // Sem correção: a página que o servidor deu fica, mesmo fora do total.
    expect(result.current.page).toBe(30);
  });

  it("página que não é número (URL velha) volta à 1 e avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onStateChange = vi.fn();
    const { result } = renderHook(() =>
      useCollection(products, { defaultState: { page: Number.NaN }, onStateChange }),
    );

    expect(result.current.items).toHaveLength(10);
    expect(result.current.state.page).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`page`"));
    error.mockRestore();
  });

  it("sem pageSize, vale o do KitDefaults Collection", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitDefaults value={{ Collection: { pageSize: 5 } }}>{children}</KitDefaults>
    );
    const { result } = renderHook(() => useCollection(products), { wrapper });

    expect(result.current.state.pageSize).toBe(5);
    expect(result.current.items).toHaveLength(5);
    expect(result.current.pageCount).toBe(5);
  });
});
