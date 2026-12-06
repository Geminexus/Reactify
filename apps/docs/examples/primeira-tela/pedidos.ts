import { z } from "zod";

export type OrderStatus = "awaitingPayment" | "picking" | "delivered";

export interface Order {
  id: string;
  customer: string;
  total: number;
  deliveryDate: string;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  delivered: "Entregue",
};

export const statusAccents = {
  awaitingPayment: "warning",
  picking: "progress",
  delivered: "success",
} as const;

export const initialOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    deliveryDate: "2026-12-12",
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    deliveryDate: "2026-12-11",
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    total: 714.2,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
];

export const customers = [
  "Mercado Bom Preço",
  "Padaria Trigo Fino",
  "Café Serra Azul",
  "Empório Vila Rica",
  "Hortifruti Boa Safra",
];

// O título e o resumo de cada rota do app.
export const pages: Record<
  string,
  { title: string; description: string; empty: string; emptyDescription: string }
> = {
  "/pedidos": {
    title: "Pedidos",
    description: "Os pedidos da semana, do mais novo ao mais antigo.",
    empty: "Nenhum pedido nesta semana",
    emptyDescription: "Os pedidos novos aparecem aqui assim que são criados.",
  },
  "/clientes": {
    title: "Clientes",
    description: "Quem compra da loja.",
    empty: "Nenhum cliente cadastrado",
    emptyDescription: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/produtos": {
    title: "Produtos",
    description: "O catálogo e o estoque.",
    empty: "Nenhum produto cadastrado",
    emptyDescription: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
};

export const orderSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  total: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  deliveryDate: z.iso.date({ error: "Escolha a data de entrega." }),
});

export type NewOrder = z.infer<typeof orderSchema>;
