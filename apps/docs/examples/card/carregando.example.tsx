import { Button, Card } from "@geminexus/reactify";
import { RefreshCwIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

export default function TodayDeliveries() {
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState("14:20");
  const refresh = () => {
    setLoading(true);
    // Simula a resposta do servidor.
    setTimeout(() => {
      setTime("14:35");
      setLoading(false);
    }, 1500);
  };
  return (
    <Card
      className="w-full max-w-80"
      loading={loading}
      prependIcon={<TruckIcon aria-hidden />}
      title="Entregas de hoje"
      subtitle={`Atualizado às ${time}`}
      actions={
        <Button
          variant="outlined"
          color="neutral"
          size="sm"
          prependIcon={<RefreshCwIcon aria-hidden />}
          disabled={loading ? "Atualizando as entregas." : undefined}
          onClick={refresh}
        >
          Atualizar
        </Button>
      }
    >
      {/* O número anterior fica à mostra até o novo chegar. */}
      <div className="flex flex-col gap-1">
        <span className="text-display tabular-nums">42</span>
        <span className="text-meta text-muted-foreground">12 em rota, 3 com atraso</span>
      </div>
    </Card>
  );
}
