import { Button, Card, Metric } from "@geminexus/reactify";
import { PackageCheckIcon, WalletIcon } from "lucide-react";

export default function WeekCards() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
      <Card
        prependIcon={<WalletIcon aria-hidden />}
        title="Receita da semana"
        subtitle="30 nov a 6 dez"
        headerActions={
          <Button variant="text" size="sm" href="/relatorios/receita">
            Relatório
          </Button>
        }
      >
        <Metric
          label="Faturado"
          value={48_200}
          format="currency"
          delta={{ value: 0.12, format: "percent", label: "vs. semana anterior", goodWhen: "up" }}
        />
      </Card>
      <Card
        prependIcon={<PackageCheckIcon aria-hidden />}
        title="Entregas no prazo"
        subtitle="30 nov a 6 dez"
        headerActions={
          <Button variant="text" size="sm" href="/entregas?periodo=semana">
            Entregas
          </Button>
        }
      >
        <Metric
          label="No prazo"
          value={0.947}
          format="percent"
          fractionDigits={1}
          delta={{ value: -0.012, label: "vs. semana anterior", goodWhen: "up" }}
        />
      </Card>
    </div>
  );
}
