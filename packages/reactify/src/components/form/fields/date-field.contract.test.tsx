import { describeFieldContract } from "../../../test/field-contract";
import { dateFieldParts } from "../field-types";
import { DateField } from "./date-field";

describeFieldContract({
  name: "DateField",
  slot: "date-field",
  parts: dateFieldParts,
  // Marca do Base UI no popup.
  internalAttrs: ["data-base-ui-focusable"],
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
  ],
});
