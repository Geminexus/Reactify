import { describeFieldContract } from "../../../test/field-contract";
import { radioFieldParts } from "../field-types";
import { RadioField } from "./radio-field";

describeFieldContract({
  name: "RadioField",
  slot: "radio-field",
  parts: radioFieldParts,
  render: (probe) => (
    <RadioField
      className={probe.className}
      label="Entrega"
      defaultValue="normal"
      error="Escolha a entrega"
      options={[
        { value: "normal", label: "Normal", description: "Até 5 dias úteis" },
        { value: "agendada", label: "Agendada", disabled: "Só em dias úteis" },
      ]}
    />
  ),
  extra: [() => <RadioField label="Canal" inline disabled options={["Loja", "Balcão"]} />],
});
