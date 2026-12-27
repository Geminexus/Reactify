import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const STORAGE_KEY = "docs-tour-pedidos-v1";

const steps: TourStep[] = [
  { title: "Novidades do painel", description: "Duas mudanças desde a sua última visita." },
  {
    target: "#tour-busca",
    title: "Busca por cliente",
    description: "Agora a busca acha também pelo nome do cliente.",
  },
];

export default function FirstVisitTour() {
  // O `key` remonta o passeio depois de "esquecer": ele lê a chave ao montar.
  const [visit, setVisit] = useState(0);
  return (
    <>
      <OrdersPanel
        actions={
          <Button
            variant="text"
            onClick={() => {
              window.localStorage.removeItem(STORAGE_KEY);
              setVisit((current) => current + 1);
            }}
          >
            Esquecer e mostrar de novo
          </Button>
        }
      />
      {/* Com `storageKey`, o `defaultOpen` só abre para quem ainda não viu:
          conclua ou pule e recarregue o exemplo. */}
      <Tour key={visit} steps={steps} defaultOpen storageKey={STORAGE_KEY} />
    </>
  );
}
