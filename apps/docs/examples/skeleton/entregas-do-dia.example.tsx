import { Button, Card, Skeleton } from "@geminexus/reactify";
import { RefreshCwIcon, TruckIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { deliveries } from "./entregas";

export default function TodayDeliveries() {
  const [loading, setLoading] = useState(true);

  // A busca de mentira do exemplo: as entregas chegam em 1,5 s.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card
      title="Entregas de hoje"
      className="w-full max-w-md"
      headerActions={
        <Button
          size="sm"
          variant="text"
          prependIcon={<RefreshCwIcon aria-hidden />}
          disabled={loading ? "As entregas estão carregando." : undefined}
          onClick={() => setLoading(true)}
        >
          Recarregar
        </Button>
      }
    >
      {/* O esqueleto tem a forma da lista: quatro itens com o círculo à esquerda. */}
      <Skeleton preset="list" rows={4} avatar loading={loading} aria-label="Carregando entregas">
        <ul className="flex flex-col">
          {deliveries.map((delivery) => (
            <li key={delivery.id} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
              >
                <TruckIcon className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-ui font-medium break-words">
                  Pedido #{delivery.order} · {delivery.customer}
                </span>
                <span className="text-meta text-muted-foreground tabular-nums">
                  {delivery.window} · {delivery.city}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Skeleton>
    </Card>
  );
}
