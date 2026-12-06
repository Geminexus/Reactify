export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
