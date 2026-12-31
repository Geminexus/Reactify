import { describeFieldContract } from "../../../test/field-contract";
import { dateTimeFieldParts, dateTimeFieldStates } from "../field-types";
import { DateTimeField } from "./date-time-field";

describeFieldContract({
  name: "DateTimeField",
  slot: "date-time-field",
  // O calendário do painel é o `Calendar` do primitivo.
  subpieceSlots: ["calendar"],
  parts: dateTimeFieldParts,
  states: dateTimeFieldStates,
  // A lista dos horários dentro do painel (a parte visível é cada horário, `option`).
  internalSlots: ["date-time-field-list"],
  render: (probe) => (
    <DateTimeField
      {...probe}
      label="Retirada"
      defaultValue={new Date(2026, 11, 9, 14, 30)}
      clearable
      hint="Horário comercial"
      defaultOpen
    />
  ),
  extra: [
    () => (
      <DateTimeField
        label="Entrega"
        defaultValue={new Date(2026, 11, 9, 8, 0)}
        hourCycle={12}
        readonly
      />
    ),
  ],
});
