import { Chip, ErrorPage } from "@geminexus/reactify";
import { ClockIcon } from "lucide-react";

function checkAgain() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

// A manutenção programada diz até quando vai e onde acompanhar.
export default function Maintenance() {
  return (
    <ErrorPage
      status="maintenance"
      title="Voltamos às 6h"
      description="Estamos atualizando o estoque e as entregas. Os pedidos feitos até agora estão guardados."
      onRetry={checkAgain}
      homeHref={false}
    >
      <Chip variant="tonal" color="neutral" prependIcon={<ClockIcon aria-hidden />}>
        Previsão: hoje, das 2h às 6h
      </Chip>
    </ErrorPage>
  );
}
