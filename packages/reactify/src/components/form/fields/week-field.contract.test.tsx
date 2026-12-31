import { describeFieldContract } from "../../../test/field-contract";
import { weekFieldParts } from "../field-types";
import { WeekField } from "./week-field";

describeFieldContract({
  name: "WeekField",
  slot: "week-field",
  // O calendário do painel é o `Calendar` do primitivo.
  subpieceSlots: ["calendar"],
  parts: weekFieldParts,
  states: [],
  render: (probe) => (
    <WeekField
      {...probe}
      label="Semana do relatório"
      defaultValue="2026-W53"
      min="2026-W40"
      clearable
      hint="De segunda a domingo"
      defaultOpen
    />
  ),
  extra: [() => <WeekField label="Semana da entrega" defaultValue="2026-W10" readonly />],
});
