import type { KanbanColumn, KanbanItem } from "@geminexus/reactify";

/** As etapas de um pedido, na ordem do quadro. */
export const etapas: KanbanColumn[] = [
  { id: "novo", title: "Novos" },
  { id: "separacao", title: "Em separação" },
  { id: "entrega", title: "Saiu para entrega" },
  { id: "entregue", title: "Entregues" },
];

/** Os pedidos do dia, no formato padrão do cartão. */
export const pedidos: KanbanItem[] = [
  {
    id: "1042",
    column: "novo",
    label: "Pedido 1042",
    description: "Mercado Bom Preço · 12 itens",
    meta: "R$ 1.304,80",
  },
  {
    id: "1043",
    column: "novo",
    label: "Pedido 1043",
    description: "Padaria Trigo Fino · 4 itens",
    meta: "R$ 286,40",
  },
  {
    id: "1039",
    column: "separacao",
    label: "Pedido 1039",
    description: "Restaurante Sabor da Serra · 31 itens",
    meta: "R$ 4.920,00",
  },
  {
    id: "1036",
    column: "entrega",
    label: "Pedido 1036",
    description: "Farmácia Vida · 7 itens",
    meta: "R$ 612,15",
  },
  {
    id: "1031",
    column: "entregue",
    label: "Pedido 1031",
    description: "Empório das Frutas · 18 itens",
    meta: "R$ 2.048,90",
  },
];

/**
 * Os dados com o cartão no lugar novo: troca a coluna do item e o põe na
 * posição `index` entre os cartões da coluna de destino.
 */
export function moverPedido<T extends { id: string; column: string }>(
  itens: readonly T[],
  id: string,
  para: string,
  index: number,
): T[] {
  const movido = itens.find((item) => item.id === id);
  if (!movido) return [...itens];
  const resto = itens.filter((item) => item.id !== id);
  const daColuna = resto.filter((item) => item.column === para);
  const depois = daColuna[index];
  const posicao = depois ? resto.indexOf(depois) : resto.length;
  return [...resto.slice(0, posicao), { ...movido, column: para }, ...resto.slice(posicao)];
}
