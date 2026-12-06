import { Button, Card, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

export default function SkeletonWrapper() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o pedido" : "Carregar de novo"}
      </Button>
      {/* Carregando, o preset no lugar; pronto, só o conteúdo, sem a região que anuncia. */}
      <Skeleton preset="card" lines={2} loading={loading}>
        <Card title="Pedido #4821" subtitle="Mercado Bom Preço">
          <p className="text-ui text-muted-foreground">
            14 itens, entrega prevista para sexta-feira.
          </p>
        </Card>
      </Skeleton>
    </div>
  );
}
