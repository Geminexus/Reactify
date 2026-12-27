export interface Order {
  id: string;
  customer: string;
  status: "Em transporte" | "Separado" | "Entregue";
  tone: "progress" | "info" | "success";
  total: number;
}

export const orders: Order[] = [
  {
    id: "4827",
    customer: "Empório Vida Plena",
    status: "Em transporte",
    tone: "progress",
    total: 1284,
  },
  { id: "4826", customer: "Livraria do Bairro", status: "Separado", tone: "info", total: 412.9 },
  { id: "4825", customer: "Café Aurora", status: "Entregue", tone: "success", total: 89.7 },
];
