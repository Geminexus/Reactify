export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  total: string;
  status: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: "R$ 1.284,90",
  status: "Aguardando aprovação",
};
