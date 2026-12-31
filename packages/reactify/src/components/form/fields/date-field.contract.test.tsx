import { describeFieldContract } from "../../../test/field-contract";
import { dateFieldParts, dateFieldStates } from "../field-types";
import { DateField } from "./date-field";

describeFieldContract({
  name: "DateField",
  slot: "date-field",
  // O calendário do painel é o `Calendar` do primitivo.
  subpieceSlots: ["calendar"],
  parts: dateFieldParts,
  states: dateFieldStates,
  render: (probe) => (
    <DateField
      {...probe}
      label="Entrega"
      defaultValue={new Date(2026, 11, 9)}
      clearable
      hint="Dia útil"
      defaultOpen
    />
  ),
  extra: [
    () => (
      <DateField
        label="Período"
        range
        defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 9) }}
        readonly
      />
    ),
    // Os atalhos de período: o painel aberto, com um atalho que sai do `max`.
    () => (
      <DateField
        label="Período do relatório"
        range
        presets
        max={new Date(2026, 11, 20)}
        defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 9) }}
        defaultOpen
      />
    ),
  ],
});
