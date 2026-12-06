export interface ChatLine {
  id: string;
  from: "customer" | "team";
  text: string;
}

export const initialChat: ChatLine[] = [
  { id: "1", from: "customer", text: "Bom dia! O pedido #1042 já saiu?" },
  { id: "2", from: "team", text: "Bom dia! Saiu hoje às 8h pela rota norte." },
  { id: "3", from: "customer", text: "Qual a previsão de chegada?" },
  { id: "4", from: "team", text: "Quinta-feira, dia 17, entre 9h e 12h." },
  { id: "5", from: "customer", text: "Ótimo. Alguém precisa assinar o recebimento?" },
  { id: "6", from: "team", text: "Sim, qualquer pessoa maior de idade no endereço." },
  { id: "7", from: "customer", text: "Combinado, vou avisar a recepção." },
];
