import { Button, CountUp } from "@geminexus/reactify";
import { useState } from "react";

const numbers = [
  { value: 12480, label: "pedidos entregues", suffix: "+" },
  { value: 0.984, label: "entregas no prazo", format: "percent" as const },
  { value: 1840000, label: "em vendas no ano", format: "currency" as const, compact: true },
  { value: 320, label: "lojas na plataforma" },
];

export default function ProvaSocial() {
  // Trocar a chave monta os números de novo: a contagem recomeça.
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <dl
        key={round}
        className="m-0 grid w-full grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-6"
      >
        {numbers.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-1 text-center">
            <dd className="m-0 text-display font-semibold text-foreground">
              <CountUp
                value={item.value}
                format={item.compact ? "compact" : (item.format ?? "integer")}
                prefix={item.compact ? "R$ " : undefined}
                suffix={item.suffix}
                duration={900}
              />
            </dd>
            <dt className="text-meta text-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </dl>
      <Button variant="outlined" onClick={() => setRound((current) => current + 1)}>
        Contar de novo
      </Button>
    </div>
  );
}
