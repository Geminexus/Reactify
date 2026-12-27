import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    // Sem `target`: o cartão abre no centro, para dar as boas-vindas.
    title: "Boas-vindas ao painel de pedidos",
    description: "Em quatro passos você conhece o que mais vai usar por aqui.",
  },
  {
    target: "#tour-metricas",
    title: "O dia em números",
    description: "Pedidos, receita e o que ainda está em separação, atualizados a cada venda.",
  },
  {
    target: "#tour-busca",
    title: "Ache um pedido",
    description: "Busque pelo código ou pelo nome do cliente.",
  },
  {
    target: "#tour-novo-pedido",
    title: "Crie o primeiro pedido",
    description: "O botão fica sempre no topo, em qualquer tela do painel.",
    placement: "start",
  },
];

export default function WelcomeTour() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <OrdersPanel
        actions={
          <Button variant="text" onClick={() => setOpen(true)}>
            Rever o passeio
          </Button>
        }
      />
      {/* O `key` recomeça do primeiro passo cada vez que o passeio abre. */}
      <Tour key={String(open)} steps={steps} open={open} onOpenChange={setOpen} />
    </>
  );
}
