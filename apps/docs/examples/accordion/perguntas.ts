export interface Question {
  id: string;
  title: string;
  answer: string;
}

export const questions: Question[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    answer:
      "Pedidos pagos até as 14h saem no mesmo dia. Capitais recebem em até 3 dias úteis; as demais cidades, em até 7. O prazo exato aparece no carrinho, antes do pagamento.",
  },
  {
    id: "frete",
    title: "Quando o frete é grátis?",
    answer:
      "Em compras acima de R$ 199 para as regiões Sul e Sudeste. Nas demais, o desconto no frete aparece no carrinho.",
  },
  {
    id: "troca",
    title: "Como peço uma troca ou devolução?",
    answer:
      "Abra o pedido em Meus pedidos e escolha Trocar item, em até 30 dias depois da entrega. A primeira troca tem frete grátis, e o reembolso sai em até 5 dias úteis depois que o produto chega ao nosso estoque.",
  },
  {
    id: "pagamento",
    title: "Quais formas de pagamento a loja aceita?",
    answer: "Pix, boleto e cartão de crédito em até 6 parcelas sem juros.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    answer:
      "A nota vai para o seu e-mail quando o pedido é faturado e fica disponível na página do pedido.",
  },
];
