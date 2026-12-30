import { Calendar, useFormat, type CalendarRange } from "@geminexus/reactify";
import { useState } from "react";

import { HOJE } from "./agenda";

export default function Periodo() {
  const { formatDate } = useFormat();
  const [periodo, setPeriodo] = useState<CalendarRange | null>({
    from: new Date(2026, 10, 23),
    to: new Date(2026, 11, 6),
  });
  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Dois meses lado a lado quando cabem; no celular, um abaixo do outro. */}
      <Calendar
        label="Período do relatório"
        selection="range"
        numberOfMonths={2}
        today={HOJE}
        max={HOJE}
        range={periodo}
        onRangeChange={setPeriodo}
      />
      <p aria-live="polite" className="m-0 text-ui text-muted-foreground">
        {periodo
          ? `Vendas de ${formatDate(periodo.from, "date")} a ${formatDate(periodo.to, "date")}.`
          : "Escolha o primeiro e o último dia."}
      </p>
    </div>
  );
}
