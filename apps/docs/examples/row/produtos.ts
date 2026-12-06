export interface Produto {
  sku: string;
  nome: string;
  categoria: string;
  /** Na moeda do provider. */
  preco: number;
  estoque: number;
}

export const produtos: Produto[] = [
  {
    sku: "CAF-500",
    nome: "Café torrado e moído, 500 g",
    categoria: "Mercearia",
    preco: 18.5,
    estoque: 46,
  },
  { sku: "ARZ-5KG", nome: "Arroz tipo 1, 5 kg", categoria: "Mercearia", preco: 27.9, estoque: 120 },
  {
    sku: "DET-500",
    nome: "Detergente neutro, 500 ml",
    categoria: "Limpeza",
    preco: 2.89,
    estoque: 0,
  },
  {
    sku: "LEI-1L",
    nome: "Leite integral, 1 l",
    categoria: "Laticínios",
    preco: 5.49,
    estoque: 210,
  },
  {
    sku: "SAB-90",
    nome: "Sabonete de glicerina, 90 g",
    categoria: "Higiene",
    preco: 3.19,
    estoque: 8,
  },
  {
    sku: "QJO-500",
    nome: "Queijo muçarela fatiado, 500 g",
    categoria: "Laticínios",
    preco: 32.9,
    estoque: 17,
  },
];
