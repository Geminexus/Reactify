import { Metric } from "@geminexus/reactify";

export default function Variation() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-6">
      {/* #region variacao */}
      {/* Pedidos melhoram para cima: a alta é boa. */}
      <Metric
        label="Pedidos na semana"
        value={312}
        delta={{ value: 28, label: "vs. semana anterior", goodWhen: "up" }}
      />
      {/* O tempo de atendimento melhora para baixo: a queda é boa. */}
      <Metric
        label="Tempo médio de atendimento"
        value={252_000}
        format="duration"
        delta={{ value: -38_000, label: "vs. semana anterior", goodWhen: "down" }}
      />
      {/* Devoluções em alta: ruim. */}
      <Metric
        label="Devoluções"
        value={17}
        delta={{ value: 5, label: "vs. semana anterior", goodWhen: "down" }}
      />
      {/* #endregion */}
    </div>
  );
}
