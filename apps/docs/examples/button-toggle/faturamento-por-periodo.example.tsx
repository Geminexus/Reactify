import { ButtonToggle, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { faturamento, periodos } from "./periodos";

export default function FaturamentoPorPeriodo() {
  const [periodo, setPeriodo] = useState(["30"]);
  const { formatNumber, formatCount } = useFormat();
  const resumo = faturamento[periodo[0]];
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 font-semibold">Faturamento</p>
        <ButtonToggle
          label="Período do faturamento"
          variant="tonal"
          density="compact"
          items={periodos}
          value={periodo}
          onValueChange={setPeriodo}
          mandatory
        />
      </div>
      <p className="m-0 text-display tabular-nums">{formatNumber("currency", resumo.total)}</p>
      <p className="m-0 text-meta text-muted-foreground">
        <span className="tabular-nums">{formatCount(resumo.pedidos)}</span> pedidos nos últimos{" "}
        {periodos.find((item) => item.value === periodo[0])?.label}
      </p>
    </div>
  );
}
