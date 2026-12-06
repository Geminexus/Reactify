export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export interface Pedido {
  codigo: string;
  cliente: string;
  cidade: string;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  itens: ItemDoPedido[];
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  cidade: "Goiânia, GO",
  criadoEm: "2026-03-09T14:30:00",
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
  ],
};

/** Soma dos itens (quantidade × preço). */
export function totalDoPedido({ itens }: Pedido): number {
  return itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
}
