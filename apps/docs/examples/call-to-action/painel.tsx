import { Card, Metric } from "@geminexus/reactify";

/** A "captura" ao lado da chamada: uma peça viva, que segue o tema. */
export function MonthPanel() {
  return (
    <Card variant="outlined" title="Fechamento de dezembro" className="w-full text-start shadow-lg">
      <div className="flex flex-col gap-5">
        <Metric
          size="lg"
          label="Faturado no mês"
          value={48290}
          format="currency"
          delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        />
        <Metric label="Faturas conciliadas" value={312} format="integer" />
      </div>
    </Card>
  );
}
