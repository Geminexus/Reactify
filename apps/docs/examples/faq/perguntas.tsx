import type { FaqItem } from "@geminexus/reactify";

// As perguntas da loja, uma vez só: os exemplos mostram a mesma lista.
export const perguntas: FaqItem[] = [
  {
    id: "prazo",
    question: "Qual o prazo de entrega?",
    answer:
      "Até 5 dias úteis para as capitais e até 9 para as demais cidades. O prazo de cada pedido aparece antes do pagamento.",
  },
  {
    id: "troca",
    question: "Como peço uma troca ou devolução?",
    answer:
      "Pelo próprio pedido, em até 30 dias depois da entrega. A primeira troca não tem custo de frete.",
  },
  {
    id: "pagamento",
    question: "Quais formas de pagamento a loja aceita?",
    answer: "Cartão de crédito em até 6 vezes sem juros, Pix e boleto à vista.",
  },
  {
    id: "frete",
    question: "O frete é grátis?",
    answer:
      "Em pedidos acima de R$ 200 para todo o país. Abaixo disso, o valor aparece no carrinho.",
  },
  {
    id: "nota",
    question: "A nota fiscal vem com o pedido?",
    answer: "Vai por e-mail assim que o pedido é faturado e fica disponível na página dele.",
  },
  {
    id: "rastreio",
    question: "Como acompanho a entrega?",
    answer:
      "Cada mudança de status chega por e-mail, e a página do pedido mostra o caminho em tempo real.",
  },
];
