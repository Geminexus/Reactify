import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const etapasDoCheckout: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];
