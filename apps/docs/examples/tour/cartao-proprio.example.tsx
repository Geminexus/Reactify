import { Button, Progress, Tour, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  { target: "#tour-metricas", title: "O dia em números" },
  { target: "#tour-busca", title: "Ache um pedido" },
  { target: "#tour-novo-pedido", title: "Crie o primeiro pedido", placement: "start" },
];

export default function TourWithOwnCard() {
  return (
    <>
      <OrdersPanel />
      <Tour
        steps={steps}
        defaultOpen
        slots={{
          // O cartão é seu; a posição, o destaque, o foco e o teclado seguem do kit.
          card: ({ step, index, count, isLast, next, skip }) => (
            <div className="flex flex-col gap-3">
              <Progress textValue="Progresso do passeio" value={index + 1} max={count} />
              <p className="m-0 text-title text-foreground">{step.title}</p>
              <div className="flex justify-end gap-2">
                {!isLast && (
                  <Button variant="text" color="neutral" size="sm" onClick={skip}>
                    Agora não
                  </Button>
                )}
                <Button variant="flat" color="primary" size="sm" onClick={next}>
                  {isLast ? "Entendi" : "Continuar"}
                </Button>
              </div>
            </div>
          ),
        }}
      />
    </>
  );
}
