export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
