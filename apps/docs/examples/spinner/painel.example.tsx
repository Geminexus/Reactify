import { Button, Card, Spinner } from "@geminexus/reactify";
import { useState } from "react";

export default function Painel() {
  const [loading, setLoading] = useState(true);
  return (
    <Card
      title="Rota de entrega"
      className="w-full max-w-sm"
      actions={
        <Button size="sm" onClick={() => setLoading((current) => !current)}>
          {loading ? "Mostrar a rota" : "Calcular de novo"}
        </Button>
      }
    >
      {loading ? (
        // Um bloco pequeno, sem forma conhecida de antemão: o indicador no centro.
        <div className="flex h-24 flex-col items-center justify-center gap-2 text-muted-foreground">
          <Spinner size="lg" label="Calculando a rota" />
          <span aria-hidden className="text-meta">
            Calculando a rota
          </span>
        </div>
      ) : (
        <p className="m-0 flex h-24 items-center text-body">
          3 paradas, 42 km, chegada prevista às 16h20.
        </p>
      )}
    </Card>
  );
}
