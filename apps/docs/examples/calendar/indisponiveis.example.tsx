import { Calendar, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { HOJE } from "./agenda";

// A loja entrega de segunda a sábado, a partir de amanhã e por 30 dias.
const primeiroDia = new Date(2026, 11, 16);
const ultimoDia = new Date(2027, 0, 14);
const natal = new Date(2026, 11, 25);

function semEntrega(data: Date): boolean | string {
  if (data.getDay() === 0) return "Sem entrega aos domingos";
  if (data.getTime() === natal.getTime()) return "Sem entrega no Natal";
  return false;
}

export default function Indisponiveis() {
  const { formatDate } = useFormat();
  const [dia, setDia] = useState<Date | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        label="Data da entrega"
        today={HOJE}
        min={primeiroDia}
        max={ultimoDia}
        isDateDisabled={semEntrega}
        value={dia}
        onValueChange={setDia}
      />
      <p aria-live="polite" className="m-0 text-ui text-muted-foreground">
        {dia
          ? `Entrega em ${formatDate(dia, "date")}.`
          : "Entregamos de segunda a sábado, nos próximos 30 dias."}
      </p>
    </div>
  );
}
