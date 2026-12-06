// 47 pedidos da loja, do mais novo ao mais antigo.
const customers = [
  "Mercado Bom Preço",
  "Padaria Pão Quente",
  "Ana Beatriz Costa",
  "Armazém Santa Luzia",
  "Bruno Almeida",
  "Empório do Centro",
  "Carla Mendes Ribeiro",
];
const statuses = ["Em separação", "Despachado", "Entregue"] as const;

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: (typeof statuses)[number];
}

export const orders: Order[] = Array.from({ length: 47 }, (_, index) => ({
  id: `#${4821 - index}`,
  customer: customers[index % customers.length],
  total: 89.9 + ((index * 137) % 1200),
  status: statuses[index % statuses.length],
}));
