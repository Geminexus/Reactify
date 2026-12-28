import { Button, Metric, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

// O cartão de cada métrica: o mesmo com o esqueleto e com o número.
const card = "rounded-lg border border-border bg-card p-4";

export default function MetricSkeletons() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar os números" : "Carregar de novo"}
      </Button>
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
        {/* O esqueleto liga o que a métrica real mostra: o selo e o gráfico. */}
        <div className={card}>
          <Skeleton preset="metric" delta loading={loading} aria-label="Carregando a receita">
            <Metric
              label="Receita no mês"
              value={48_200}
              format="currency"
              delta={{ value: 0.12, format: "percent", goodWhen: "up" }}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton
            preset="metric"
            delta
            sparkline
            loading={loading}
            aria-label="Carregando os pedidos"
          >
            <Metric
              label="Pedidos"
              value={1_284}
              delta={{ value: 96, goodWhen: "up" }}
              sparkline={[980, 1_040, 1_010, 1_120, 1_190, 1_160, 1_284]}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton preset="metric" loading={loading} aria-label="Carregando o estoque">
            <Metric label="Produtos sem estoque" value={7} />
          </Skeleton>
        </div>
      </div>
    </div>
  );
}
