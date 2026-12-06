import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no `horizontal`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
