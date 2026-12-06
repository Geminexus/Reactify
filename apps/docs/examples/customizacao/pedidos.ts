export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
