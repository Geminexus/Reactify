import { describe, expect, it } from "vitest";

import {
  buildLayout,
  layoutSignature,
  moveCard,
  neighborColumn,
  placeOf,
  type KanbanLayout,
} from "./kanban-model";

interface Order {
  id: string;
  status: string;
}

const read = { id: (order: Order) => order.id, column: (order: Order) => order.status };
const columns = ["novo", "preparo", "entregue"];
const orders: Order[] = [
  { id: "a", status: "novo" },
  { id: "b", status: "preparo" },
  { id: "c", status: "novo" },
  { id: "d", status: "arquivado" },
];

const asObject = (layout: KanbanLayout) => Object.fromEntries(layout);

describe("buildLayout", () => {
  it("agrupa por coluna na ordem dos dados e separa a coluna desconhecida", () => {
    const { layout, unknown } = buildLayout(columns, orders, read);
    expect(asObject(layout)).toEqual({ novo: ["a", "c"], preparo: ["b"], entregue: [] });
    expect(unknown).toEqual(["d"]);
  });
});

describe("layoutSignature", () => {
  it("muda quando um cartão troca de coluna ou de ordem, e só então", () => {
    const base = layoutSignature(columns, orders, read);
    expect(layoutSignature(columns, [...orders], read)).toBe(base);
    const moved = orders.map((order) =>
      order.id === "a" ? { ...order, status: "preparo" } : order,
    );
    expect(layoutSignature(columns, moved, read)).not.toBe(base);
    expect(layoutSignature(columns, [...orders].reverse(), read)).not.toBe(base);
  });
});

describe("moveCard", () => {
  const { layout } = buildLayout(columns, orders, read);

  it("leva o cartão a outra coluna, na posição pedida", () => {
    const next = moveCard(layout, "a", { column: "preparo", index: 0 });
    expect(asObject(next)).toEqual({ novo: ["c"], preparo: ["a", "b"], entregue: [] });
  });

  it("reordena na mesma coluna contando a posição sem o próprio cartão", () => {
    const next = moveCard(layout, "a", { column: "novo", index: 1 });
    expect(asObject(next).novo).toEqual(["c", "a"]);
  });

  it("prende a posição ao tamanho da coluna", () => {
    const next = moveCard(layout, "a", { column: "entregue", index: 9 });
    expect(placeOf(next, "a")).toEqual({ column: "entregue", index: 0 });
  });

  it("devolve o mesmo quadro quando nada muda ou a coluna não existe", () => {
    expect(moveCard(layout, "a", { column: "novo", index: 0 })).toBe(layout);
    expect(moveCard(layout, "a", { column: "arquivado", index: 0 })).toBe(layout);
  });
});

describe("neighborColumn", () => {
  it("pula a coluna que não aceita o cartão e para nas pontas", () => {
    const accepts = (id: string) => id !== "preparo";
    expect(neighborColumn(columns, "novo", 1, accepts)).toBe("entregue");
    expect(neighborColumn(columns, "entregue", 1, accepts)).toBe(undefined);
    expect(neighborColumn(columns, "entregue", -1, accepts)).toBe("novo");
  });
});
