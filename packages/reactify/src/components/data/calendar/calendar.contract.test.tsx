import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Calendar, calendarParts, calendarStates } from "./calendar";

const today = new Date(2026, 11, 15);

describePieceContract({
  name: "Calendar",
  slot: "calendar",
  parts: calendarParts,
  states: calendarStates,
  // As setas, o rótulo do mês e os dias são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  // Chaves da biblioteca: na célula, o dia e o mês dela e a célula escondida
  // (dia vizinho com `showOutsideDays={false}`); na grade, o modo e os vários meses.
  internalAttrs: ["data-day", "data-month", "data-hidden", "data-mode", "data-multiple-months"],
  render: (probe) => (
    <Calendar
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do calendário é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Entregas do mês"
      today={today}
      size="lg"
      fullWidth
      defaultValue={new Date(2026, 11, 10)}
      isDateDisabled={(date) => date.getDay() === 0}
      getDayMarker={(date) =>
        date.getDate() === 18 ? { label: "3 entregas", count: 3, color: "success" } : undefined
      }
    />
  ),
  extra: [
    () => <Calendar today={today} selection="range" numberOfMonths={2} loading readonly />,
    () => <Calendar today={today} selection="none" disabled showOutsideDays={false} />,
  ],
});
