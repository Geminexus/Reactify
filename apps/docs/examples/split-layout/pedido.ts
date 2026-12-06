export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export const pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  frete: 39.9,
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
    { sku: "FAR-1KG", produto: "Farinha de trigo, 1 kg", quantidade: 18, preco: 5.39 },
    { sku: "LEI-1L", produto: "Leite integral, 1 l", quantidade: 48, preco: 5.49 },
    { sku: "MOL-340", produto: "Molho de tomate, 340 g", quantidade: 36, preco: 2.99 },
    { sku: "SAL-1KG", produto: "Sal refinado, 1 kg", quantidade: 10, preco: 2.49 },
    { sku: "BIS-200", produto: "Biscoito cream cracker, 200 g", quantidade: 30, preco: 4.19 },
    { sku: "DET-500", produto: "Detergente neutro, 500 ml", quantidade: 24, preco: 2.89 },
  ] satisfies ItemDoPedido[],
};

/** Soma dos itens (quantidade × preço), sem o frete. */
export const subtotal = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
