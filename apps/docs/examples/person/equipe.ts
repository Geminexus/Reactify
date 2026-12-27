export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
