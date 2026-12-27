import { Tour, toast, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    target: "#tour-lista",
    title: "Os últimos pedidos",
    description: "A lista mostra o que entrou por último. Quer ver um pedido de exemplo?",
    placement: "top",
    // Ações extras do passo, no formato das ações do kit.
    actions: [{ label: "Ver exemplo", onSelect: () => toast("Abrindo o pedido PED-1042") }],
  },
  {
    target: "#tour-novo-pedido",
    title: "Experimente agora",
    description: "Com o passeio aberto, este botão segue clicável: crie um pedido de teste.",
    placement: "start",
    // `interactive`: o alvo recebe clique e foco durante o passo.
    interactive: true,
  },
];

export default function TourWithActions() {
  return (
    <>
      <OrdersPanel />
      <Tour steps={steps} defaultOpen />
    </>
  );
}
