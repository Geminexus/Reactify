// Dezembro de 2026 na loja Centro: os números das métricas batem com a lista.
export const summary = {
  month: "Dezembro",
  orders: 128,
  revenue: 48_210.5,
  awaitingPayment: 3,
  lateDeliveries: 2,
};

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: { label: string; color: "warning" | "progress" | "success" };
}

export const recentOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    status: { label: "Aguardando pagamento", color: "warning" },
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    status: { label: "Em separação", color: "progress" },
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    status: { label: "Entregue", color: "success" },
  },
];

export const lateDeliveries = [
  { id: "E-2052", customer: "Farmácia Vida", delay: "1 dia" },
  { id: "E-2058", customer: "Oficina Rocha", delay: "40 min" },
];
