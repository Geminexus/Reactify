export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  total: number;
  status: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  status: "Aguardando aprovação",
};
