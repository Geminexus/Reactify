export interface ItemDoPedido {
  id: string;
  produto: string;
  codigo: string;
  quantidade: number;
  unitario: number;
  total: number;
}

export const itens: ItemDoPedido[] = [
  {
    id: "1",
    produto: "Café torrado e moído 500 g",
    codigo: "CAF-500",
    quantidade: 12,
    unitario: 39.9,
    total: 478.8,
  },
  {
    id: "2",
    produto: "Leite integral 1 l",
    codigo: "LEI-1L",
    quantidade: 48,
    unitario: 5.99,
    total: 287.52,
  },
  {
    id: "3",
    produto: "Arroz tipo 1, 5 kg",
    codigo: "ARR-5K",
    quantidade: 20,
    unitario: 26.9,
    total: 538,
  },
  {
    id: "4",
    produto: "Feijão carioca 1 kg",
    codigo: "FEI-1K",
    quantidade: 30,
    unitario: 8.49,
    total: 254.7,
  },
];

/** A soma do pedido: 478,80 + 287,52 + 538,00 + 254,70. */
export const totalDoPedido = 1559.02;
