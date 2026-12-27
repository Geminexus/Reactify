export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
  },
  { sku: "MOC-020", name: "Mochila de lona 20 L", category: "Viagem", price: 249, stock: 48 },
  { sku: "CAD-A5", name: "Caderno pautado A5", category: "Papelaria", price: 28.5, stock: 530 },
  { sku: "GAR-750", name: "Garrafa térmica 750 ml", category: "Cozinha", price: 119, stock: 0 },
  { sku: "FON-BT", name: "Fone sem fio com estojo", category: "Áudio", price: 329, stock: 7 },
];
