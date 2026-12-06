export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  sku: string;
  product: string;
  quantity: number;
  price: number;
}

export interface OrderEvent {
  id: string;
  title: string;
  author: string;
  at: string;
}

export interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  createdAt: string;
  payment: string;
  shipping: number;
  status: OrderStatus;
  items: OrderItem[];
  history: OrderEvent[];
}

export const statusStamps = {
  awaitingPayment: { label: "Aguardando pagamento", color: "warning" },
  picking: { label: "Em separação", color: "progress" },
  shipped: { label: "Enviado", color: "info" },
  delivered: { label: "Entregue", color: "success" },
  cancelled: { label: "Cancelado", color: "neutral" },
} as const;

// O próximo passo de cada situação: o rótulo do botão e o evento que ele grava.
export const nextStep: Partial<
  Record<OrderStatus, { label: string; event: string; status: OrderStatus }>
> = {
  awaitingPayment: {
    label: "Confirmar pagamento",
    event: "Pagamento confirmado",
    status: "picking",
  },
  picking: { label: "Despachar", event: "Pedido despachado", status: "shipped" },
  shipped: { label: "Confirmar entrega", event: "Entrega confirmada", status: "delivered" },
};

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    email: "compras@bompreco.com.br",
    phone: "(31) 3224-8810",
    address: "Rua dos Guajajaras, 1470 — Barro Preto",
    city: "Belo Horizonte, MG",
    createdAt: "2026-12-04T09:12:00",
    payment: "Boleto, 28 dias",
    shipping: 48.9,
    status: "picking",
    items: [
      { sku: "CAF-1KG", product: "Café torrado em grãos 1 kg", quantity: 6, price: 64.9 },
      { sku: "ACU-5KG", product: "Açúcar cristal 5 kg", quantity: 4, price: 27.5 },
      { sku: "FIL-103", product: "Filtro de papel 103 com 30", quantity: 12, price: 6.8 },
      { sku: "LEI-1L", product: "Leite integral 1 L, caixa com 12", quantity: 3, price: 71.4 },
      { sku: "BIS-AMA", product: "Biscoito amanteigado 400 g", quantity: 10, price: 12.9 },
    ],
    history: [
      {
        id: "e4",
        title: "Separação começou no Depósito Norte",
        author: "Carla Dias",
        at: "2026-12-05T08:40:00",
      },
      { id: "e3", title: "Pagamento confirmado", author: "Financeiro", at: "2026-12-04T16:05:00" },
      {
        id: "e2",
        title: "Boleto enviado ao cliente",
        author: "Sistema",
        at: "2026-12-04T09:13:00",
      },
      {
        id: "e1",
        title: "Pedido criado pelo site",
        author: "Mercado Bom Preço",
        at: "2026-12-04T09:12:00",
      },
    ],
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    email: "pedidos@trigofino.com.br",
    phone: "(41) 3018-2290",
    address: "Avenida Sete de Setembro, 3215 — Centro",
    city: "Curitiba, PR",
    createdAt: "2026-12-03T14:30:00",
    payment: "Pix",
    shipping: 0,
    status: "awaitingPayment",
    items: [
      { sku: "FAR-25K", product: "Farinha de trigo tipo 1, 25 kg", quantity: 2, price: 119.9 },
      { sku: "FER-500", product: "Fermento biológico seco 500 g", quantity: 3, price: 24.5 },
    ],
    history: [
      {
        id: "e1",
        title: "Pedido criado pelo aplicativo",
        author: "Padaria Trigo Fino",
        at: "2026-12-03T14:30:00",
      },
    ],
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    email: "contato@serraazul.com.br",
    phone: "(81) 3426-1177",
    address: "Rua da Aurora, 295 — Boa Vista",
    city: "Recife, PE",
    createdAt: "2026-12-01T10:02:00",
    payment: "Cartão de crédito, 3 vezes",
    shipping: 62.4,
    status: "delivered",
    items: [
      { sku: "CAF-1KG", product: "Café torrado em grãos 1 kg", quantity: 20, price: 64.9 },
      { sku: "XIC-090", product: "Xícara de porcelana 90 ml", quantity: 24, price: 18.9 },
    ],
    history: [
      {
        id: "e4",
        title: "Entrega confirmada",
        author: "Transportadora Rota 3",
        at: "2026-12-03T11:20:00",
      },
      { id: "e3", title: "Pedido despachado", author: "Bruno Lima", at: "2026-12-02T07:55:00" },
      { id: "e2", title: "Pagamento aprovado", author: "Financeiro", at: "2026-12-01T10:03:00" },
      {
        id: "e1",
        title: "Pedido criado pelo site",
        author: "Café Serra Azul",
        at: "2026-12-01T10:02:00",
      },
    ],
  },
];

export const subtotal = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
