export interface Order {
  id: string;
  customer: string;
}

export const openOrders: Order[] = [
  { id: "4821", customer: "Mercado Bom Preço" },
  { id: "4820", customer: "Padaria Trigo Fino" },
  { id: "4819", customer: "Café Serra Azul" },
];
