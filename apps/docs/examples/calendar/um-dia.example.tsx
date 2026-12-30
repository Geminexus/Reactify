import { Calendar, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { HOJE } from "./agenda";

export default function UmDia() {
  const { formatDate } = useFormat();
  const [dia, setDia] = useState<Date | null>(new Date(2026, 11, 18));
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar label="Data da entrega" today={HOJE} value={dia} onValueChange={setDia} />
      <p aria-live="polite" className="m-0 text-ui text-muted-foreground">
        {dia ? `Entrega em ${formatDate(dia, "date")}.` : "Escolha o dia da entrega."}
      </p>
    </div>
  );
}
