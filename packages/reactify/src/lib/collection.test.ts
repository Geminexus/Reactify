// O container roda em UTC: o fuso fixo antes de qualquer `Date` prova o "dia
// local" num fuso que vira o dia (o Vitest roda cada arquivo num processo).
process.env.TZ = "America/Sao_Paulo";

import { describe, expect, it, vi } from "vitest";

import {
  filterItems,
  paginateItems,
  searchItems,
  sortItems,
  type DataField,
  type QueryContext,
} from "./collection";

interface Order {
  id: string;
  customer: string;
  createdAt: string | Date;
  status?: string;
  total: number;
}

const orders: Order[] = [
  { id: "o1", customer: "Padaria São João", createdAt: "2026-03-08T23:30:00", total: 80 },
  { id: "o2", customer: "Mercado Boa Vista", createdAt: "2026-03-09T00:10:00", total: 120 },
  { id: "o3", customer: "Livraria Central", createdAt: "2026-03-09T14:05:00", total: 45 },
  { id: "o4", customer: "Ótica Avenida", createdAt: "2026-03-10T09:00:00", total: 300 },
];

const fields: DataField<Order>[] = [
  { id: "customer", type: "text" },
  { id: "createdAt", type: "date" },
  { id: "total", type: "number" },
];

const context: QueryContext<Order> = { fields, locale: "pt-BR" };

const ids = (items: readonly { id: string }[]) => items.map((item) => item.id);

describe("filterItems: datas", () => {
  it("data casa pelo dia com Date e hora no meio do dia", () => {
    expect(ids(filterItems(orders, { createdAt: "2026-03-09" }, context))).toEqual(["o2", "o3"]);
    expect(ids(filterItems(orders, { createdAt: new Date(2026, 2, 9, 15, 30) }, context))).toEqual([
      "o2",
      "o3",
    ]);
  });

  it("intervalo de datas é inclusivo nas duas pontas", () => {
    const range = { from: "2026-03-09", to: new Date(2026, 2, 10) };
    expect(ids(filterItems(orders, { createdAt: range }, context))).toEqual(["o2", "o3", "o4"]);
    expect(ids(filterItems(orders, { createdAt: { from: "2026-03-10" } }, context))).toEqual([
      "o4",
    ]);
  });

  it("filtro de data em campo sem type de data casa pela forma do valor", () => {
    const untyped: QueryContext<Order> = { locale: "pt-BR", fields: [{ id: "createdAt" }] };
    const withDates = orders.map((order) => ({
      ...order,
      createdAt: new Date(String(order.createdAt)),
    }));

    expect(ids(filterItems(orders, { createdAt: "2026-03-09" }, untyped))).toEqual(["o2", "o3"]);
    expect(ids(filterItems(withDates, { createdAt: "2026-03-10" }, untyped))).toEqual(["o4"]);
    expect(
      ids(filterItems(withDates, { createdAt: { from: "2026-03-09", to: "2026-03-09" } }, untyped)),
    ).toEqual(["o2", "o3"]);
  });
});

describe("searchItems", () => {
  it("busca ignora caixa e acento, lê as chaves dadas e aceita match próprio", () => {
    expect(ids(searchItems(orders, "sao joao", context))).toEqual(["o1"]);
    expect(ids(searchItems(orders, "OTICA", context))).toEqual(["o4"]);
    // Chave dada: o número também entra, pelo texto dele.
    expect(ids(searchItems(orders, "300", { ...context, search: { keys: ["total"] } }))).toEqual([
      "o4",
    ]);
    const startsWith = vi.fn((text: string, query: string) => text.startsWith(query));
    expect(
      ids(searchItems(orders, "Livraria", { ...context, search: { match: startsWith } })),
    ).toEqual(["o3"]);
    // O `match` recebe o texto e a busca crus.
    expect(startsWith).toHaveBeenCalledWith("Livraria Central", "Livraria");
    expect(searchItems(orders, "", context)).toBe(orders);
  });

  it("casa por palavras, fora de ordem e em qualquer campo", () => {
    const tasks = [
      { id: "t1", title: "Excluir pedido", note: "Só rascunhos" },
      { id: "t2", title: "Enviar pedido", note: "Transportadora parceira" },
    ];
    const local = { locale: "pt-BR" };
    expect(ids(searchItems(tasks, "excl ped", local))).toEqual(["t1"]);
    expect(ids(searchItems(tasks, "pedido excluir", local))).toEqual(["t1"]);
    // Uma palavra no título e outra na observação.
    expect(ids(searchItems(tasks, "enviar parceira", local))).toEqual(["t2"]);
    expect(ids(searchItems(tasks, "enviar rascunhos", local))).toEqual([]);
  });
});

describe("sortItems", () => {
  interface Task {
    id: string;
    status?: string;
  }
  const tasks: Task[] = [
    { id: "t1", status: "done" },
    { id: "t2", status: "todo" },
    { id: "t3" },
    { id: "t4", status: "lost" },
    { id: "t5", status: "doing" },
    { id: "t6", status: "todo" },
  ];
  const statusContext: QueryContext<Task> = {
    locale: "pt-BR",
    fields: [{ id: "status", type: "status", statuses: { todo: {}, doing: {}, done: {} } }],
  };

  it("status ordena pela ordem do mapa, e vazio e fora do mapa vão por último nas duas direções", () => {
    expect(ids(sortItems(tasks, { id: "status", desc: false }, statusContext))).toEqual([
      "t2",
      "t6",
      "t5",
      "t1",
      "t3",
      "t4",
    ]);
    expect(ids(sortItems(tasks, { id: "status", desc: true }, statusContext))).toEqual([
      "t1",
      "t5",
      "t2",
      "t6",
      "t3",
      "t4",
    ]);
  });

  it("sortBy da chamada vence o sort do campo, que vence o tipo, e a ordem é estável", () => {
    const byTotal = (a: Order, b: Order) => a.total - b.total;
    const byCustomerLength = (a: Order, b: Order) => a.customer.length - b.customer.length;
    const withSort: QueryContext<Order> = {
      locale: "pt-BR",
      fields: [{ id: "customer", type: "text", sort: byTotal }],
    };

    expect(ids(sortItems(orders, { id: "customer", desc: false }, withSort))).toEqual([
      "o3",
      "o1",
      "o2",
      "o4",
    ]);
    expect(
      ids(
        sortItems(
          orders,
          { id: "customer", desc: false },
          { ...withSort, sortBy: { customer: byCustomerLength } },
        ),
      ),
    ).toEqual(["o4", "o1", "o3", "o2"]);
    // `desc` inverte também o comparador próprio; os empatados mantêm a ordem de entrada.
    const ties = [
      { ...orders[0], total: 10 },
      { ...orders[1], total: 20 },
      { ...orders[2], total: 10 },
    ];
    expect(ids(sortItems(ties, { id: "customer", desc: true }, withSort))).toEqual([
      "o2",
      "o1",
      "o3",
    ]);
    // Campo que não ordena: a ordem do estado é ignorada.
    const off: QueryContext<Order> = {
      locale: "pt-BR",
      fields: [{ id: "customer", sortable: false }],
    };
    expect(sortItems(orders, { id: "customer", desc: false }, off)).toBe(orders);
  });
});

describe("sem fields", () => {
  it("sem fields, filtra, ordena e busca pelas propriedades do item", () => {
    const bare: QueryContext<Order> = { locale: "pt-BR" };

    expect(ids(filterItems(orders, { customer: "central" }, bare))).toEqual(["o3"]);
    expect(ids(filterItems(orders, { total: 120 }, bare))).toEqual(["o2"]);
    expect(ids(sortItems(orders, { id: "total", desc: true }, bare))).toEqual([
      "o4",
      "o2",
      "o1",
      "o3",
    ]);
    expect(ids(sortItems(orders, { id: "createdAt", desc: false }, bare))).toEqual([
      "o1",
      "o2",
      "o3",
      "o4",
    ]);
    expect(ids(searchItems(orders, "vista", bare))).toEqual(["o2"]);
    expect(filterItems(orders, {}, bare)).toBe(orders);
  });
});

describe("paginateItems", () => {
  it("paginateItems traz a página fora do intervalo para a última", () => {
    const items = Array.from({ length: 23 }, (_, index) => index + 1);

    expect(paginateItems(items, 2, 10)).toEqual({
      items: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      page: 2,
      pageCount: 3,
    });
    expect(paginateItems(items, 9, 10)).toEqual({ items: [21, 22, 23], page: 3, pageCount: 3 });
    expect(paginateItems([], 3, 10)).toEqual({ items: [], page: 3, pageCount: 0 });
  });

  it("página ou tamanho que não é número vira o padrão", () => {
    const items = Array.from({ length: 23 }, (_, index) => index + 1);

    expect(paginateItems(items, Number.NaN, 10)).toEqual({
      items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      page: 1,
      pageCount: 3,
    });
    expect(paginateItems(items, 3, Number.NaN)).toEqual({
      items: [21, 22, 23],
      page: 3,
      pageCount: 3,
    });
  });
});
