import { describeFieldContract } from "../../../test/field-contract";
import { switchFieldParts } from "../field-types";
import { SwitchField } from "./switch-field";

describeFieldContract({
  name: "SwitchField",
  slot: "switch-field",
  parts: switchFieldParts,
  render: (probe) => (
    <SwitchField
      className={probe.className}
      label="Ativo"
      hint="Aparece na loja"
      defaultValue
      error="Confirme"
    />
  ),
  extra: [() => <SwitchField label="Ativo" disabled readonly />],
});
