export interface Feature {
  title: string;
  text: string;
}

export const features: Feature[] = [
  { title: "Pedidos", text: "Do carrinho à entrega, com o status de cada etapa." },
  { title: "Clientes", text: "Histórico de compras e contatos num só lugar." },
  { title: "Estoque", text: "Saldo por depósito e aviso de reposição." },
  { title: "Faturas", text: "Emissão, vencimento e conciliação." },
  { title: "Entregas", text: "Rotas do dia e prova de entrega." },
  { title: "Relatórios", text: "Receita, margem e giro por período." },
];
