import { ButtonToggle, CopyButton } from "@geminexus/reactify";
import { useState } from "react";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
];

export default function ReportLink() {
  const [period, setPeriod] = useState<readonly string[]>(["30"]);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <ButtonToggle
        label="Período do relatório"
        items={periods}
        value={period}
        onValueChange={setPeriod}
        mandatory
      />
      <code className="font-mono text-meta break-all text-muted-foreground">
        loja.example.com/relatorios/vendas?dias={period[0]}
      </code>
      {/* A função roda no clique: o link sai com o período escolhido na hora. */}
      <CopyButton
        variant="outlined"
        size="md"
        value={() => `https://loja.example.com/relatorios/vendas?dias=${period[0]}`}
      >
        Copiar link do relatório
      </CopyButton>
    </div>
  );
}
