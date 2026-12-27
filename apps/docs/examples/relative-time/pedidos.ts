import { day, hour, minute } from "./abertura";

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: "Novo" | "Pago" | "Em separação" | "Enviado" | "Entregue";
  /** Há quanto tempo o pedido foi criado, em ms. No app, é o `createdAt`. */
  age: number;
}

export const orders: Order[] = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1249.9, status: "Novo", age: 40_000 },
  { id: "4826", customer: "Livraria do Bairro", total: 386.5, status: "Pago", age: 12 * minute },
  {
    id: "4825",
    customer: "Distribuidora Horizonte de Materiais de Construção",
    total: 8420,
    status: "Em separação",
    age: 3 * hour,
  },
  { id: "4819", customer: "Empório Vida Plena", total: 152.3, status: "Enviado", age: 27 * hour },
  { id: "4790", customer: "Papelaria Modelo", total: 2075.4, status: "Entregue", age: 9 * day },
];

export const statusColors = {
  Novo: "primary",
  Pago: "success",
  "Em separação": "progress",
  Enviado: "neutral",
  Entregue: "neutral",
} as const;
