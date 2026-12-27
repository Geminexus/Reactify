import { describeFieldContract } from "../../../test/field-contract";
import { timeFieldParts, timeFieldStates } from "../field-types";
import { TimeField } from "./time-field";

describeFieldContract({
  name: "TimeField",
  slot: "time-field",
  parts: timeFieldParts,
  states: timeFieldStates,
  // A lista dos horários dentro do painel (a parte visível é cada horário, `option`).
  internalSlots: ["time-field-list"],
  render: (probe) => (
    <TimeField
      {...probe}
      label="Horário da entrega"
      defaultValue="14:30"
      min="08:00"
      max="18:00"
      clearable
      hint="Horário comercial"
      defaultOpen
    />
  ),
  extra: [
    () => <TimeField label="Abertura" defaultValue="08:00" seconds hourCycle={12} readonly />,
  ],
});
