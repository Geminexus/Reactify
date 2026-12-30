import { Calendar } from "@geminexus/reactify";

import { HOJE } from "./agenda";

// Os dias de fechamento do mês: o calendário só mostra, ninguém escolhe.
const fechamento = new Set([10, 20, 30]);

export default function SoExibir() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      <Calendar
        label="Fechamentos de dezembro"
        selection="none"
        today={HOJE}
        getDayMarker={(data) =>
          data.getMonth() === 11 && fechamento.has(data.getDate())
            ? { label: "fechamento do caixa", color: "warning" }
            : undefined
        }
      />
      <Calendar
        label="Entrega confirmada"
        today={HOJE}
        readonly
        value={new Date(2026, 11, 18)}
        showOutsideDays={false}
      />
    </div>
  );
}
